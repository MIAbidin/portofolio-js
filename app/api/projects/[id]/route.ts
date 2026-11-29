// app/api/projects/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import { requireAdmin } from '@/lib/auth-guard';
import { pickProjectFields } from '@/lib/project-fields';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const project = await Project.findById(id).populate('categoryId');

    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: project });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch project' }, { status: 500 });
  }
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
    const body = await request.json();
    const fields = pickProjectFields(body ?? {});

    // Jika order berubah dan bentrok dengan project lain, tukar urutannya
    if (fields.order !== undefined) {
      const newOrder = Number(fields.order);

      if (Number.isNaN(newOrder)) {
        return NextResponse.json(
          { success: false, error: 'Display order harus berupa angka' },
          { status: 400 }
        );
      }

      const current = await Project.findById(id).select('order');
      if (!current) {
        return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
      }

      const oldOrder = current.order;

      if (newOrder !== oldOrder) {
        const other = await Project.findOne({ order: newOrder, _id: { $ne: id } });

        if (other) {
          // Project lain yang memakai urutan tujuan ambil urutan lama project ini
          await Project.updateOne({ _id: other._id }, { $set: { order: oldOrder } });
        }
      }

      fields.order = newOrder;
    }

    const project = await Project.findByIdAndUpdate(
      id,
      fields,
      { new: true, runValidators: true }
    );

    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: project });
  } catch (error: any) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'Slug sudah dipakai, gunakan slug lain' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: 'Failed to update project' }, { status: 500 });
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
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return NextResponse.json({ success: false, error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: {} });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete project' }, { status: 500 });
  }
}