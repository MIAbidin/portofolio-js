// app/api/certifications/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Certification from '@/models/Certification';
import { requireAdmin } from '@/lib/auth-guard';

const FIELDS = ['name', 'issuer', 'year', 'credentialUrl', 'imagePath', 'order', 'isActive'] as const;

function pick(body: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const k of FIELDS) if (k in body) out[k] = body[k];
  return out;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await dbConnect();
    const { id } = await params;
    const body = (await request.json().catch(() => null)) ?? {};

    const cert = await Certification.findByIdAndUpdate(id, pick(body), {
      new: true,
      runValidators: true,
    });
    if (!cert) {
      return NextResponse.json({ success: false, error: 'Certification not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: cert });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return NextResponse.json({ success: false, error: 'Data tidak valid' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update certification' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await dbConnect();
    const { id } = await params;
    const cert = await Certification.findByIdAndDelete(id);
    if (!cert) {
      return NextResponse.json({ success: false, error: 'Certification not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: {} });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete certification' }, { status: 500 });
  }
}