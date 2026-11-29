import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Category from '@/models/Category';
import Project from '@/models/Project';
import { requireAdmin } from '@/lib/auth-guard';

/**
 * GET /api/categories
 * Mengambil semua kategori beserta jumlah project di tiap kategori
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const order = searchParams.get('order') === 'asc' ? 1 : -1;

    const categories = await Category.find()
      .sort({ [sortBy]: order })
      .lean();

    const counts = await Project.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map<string, number>(
      counts.map((c: any) => [String(c._id), c.count])
    );

    const data = categories.map((c: any) => ({
      ...c,
      projectsCount: countMap.get(String(c._id)) ?? 0,
    }));

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error: any) {
    console.error('GET /api/categories error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories', message: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/categories
 * Membuat kategori baru (admin)
 */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const body = await request.json();
    const { name, icon } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      );
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      return NextResponse.json(
        { success: false, error: 'Category with this name already exists' },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      icon: icon || null,
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/categories error:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create category', message: error.message },
      { status: 500 }
    );
  }
}