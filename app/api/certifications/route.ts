// app/api/certifications/route.ts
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

// GET: publik (hanya aktif). ?all=true hanya untuk admin.
export async function GET(request: NextRequest) {
  const all = new URL(request.url).searchParams.get('all') === 'true';
  if (all) {
    const denied = await requireAdmin();
    if (denied) return denied;
  }

  try {
    await dbConnect();
    const data = await Certification.find(all ? {} : { isActive: true })
      .sort({ order: 1, year: -1 })
      .lean();
    return NextResponse.json({ success: true, count: data.length, data });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch certifications' }, { status: 500 });
  }
}

// POST: admin
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await dbConnect();
    const body = (await request.json().catch(() => null)) ?? {};
    const fields = pick(body);

    if (typeof fields.name !== 'string' || !fields.name.trim()) {
      return NextResponse.json({ success: false, error: 'Nama sertifikat wajib diisi' }, { status: 400 });
    }

    const cert = await Certification.create(fields);
    return NextResponse.json({ success: true, data: cert }, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return NextResponse.json({ success: false, error: 'Data tidak valid' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to create certification' }, { status: 500 });
  }
}