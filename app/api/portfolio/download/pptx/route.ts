/**
 * app/api/portfolio/download/pptx/route.ts
 * Portfolio PPTX download. Mendukung ?lang=en (default) dan ?lang=id.
 */

import { loadPortfolioData } from '@/lib/portfolio-data';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import Skill from '@/models/Skill';
import Experience from '@/models/Experience';
import Setting from '@/models/Setting';
import { generatePptxBuffer, type PptxPayload } from '@/lib/pptx-generator';
import { getPptxLabels, type Lang } from '@/lib/pptx-labels';
import { requireAdmin } from '@/lib/auth-guard';

export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const lang: Lang =
      new URL(request.url).searchParams.get('lang') === 'id' ? 'id' : 'en';
    const isID = lang === 'id';

    await dbConnect();
    const portfolio = await loadPortfolioData();

    const [settings, projects, skills, workExps, eduRecords] = await Promise.all([
      Setting.find({}),
      Project.find({}).populate('categoryId').sort({ isFeatured: -1, order: 1 }),
      Skill.find({}).sort({ category: 1, order: 1 }),
      Experience.find({ type: 'work' }).sort({ startDate: -1 }),
      Experience.find({ type: 'education' }).sort({ startDate: -1 }),
    ]);

    // Ambil versi ID jika tersedia, jika tidak fallback ke EN
    const s = settings.reduce((acc, item) => {
      const val = isID && item.value_id ? item.value_id : item.value;
      return { ...acc, [item.key]: val };
    }, {} as Record<string, string>);

    const pick = (en: string, id: string | undefined) =>
      isID && id ? id : en;

    const payload: PptxPayload = {
      lang,
      labels: getPptxLabels(lang),
      generated_at: new Date().toLocaleDateString(
        isID ? 'id-ID' : 'en-US',
        { day: '2-digit', month: 'short', year: 'numeric' }
      ),
      owner: {
        name: s.hero_title || 'Muhammad Irfan Abidin',
        role: isID
          ? portfolio.headlineRoleId || portfolio.headlineRole
          : portfolio.headlineRole || 'IT Support & Full Stack Developer',
        about: s.about_text || '',
        email: s.contact_email || '',
        phone: s.contact_phone || '',
        location: s.contact_location || '',
        github: s.social_github || '',
        linkedin: s.social_linkedin || '',
        instagram: s.social_instagram || '',
        gpa: portfolio.gpa,
      },
      projects: projects.map((p) => ({
        id: p._id.toString(),
        title: p.title,
        description: pick(p.description, p.description_id).replace(/<[^>]*>/g, ''),
        category: (p.categoryId as any)?.name || '',
        tech_stack: p.techStack || [],
        github_url: p.githubUrl,
        demo_url: p.demoUrl,
        is_featured: p.isFeatured,
      })),
      skills: skills.map((sk) => ({
        name: sk.name,
        category: sk.category,
        level: sk.proficiency || null,
      })),
      experiences: workExps.map((e) => ({
        title: e.title,
        company: e.company,
        location: e.location || '',
        start_date: e.startDate?.toISOString().split('T')[0] || '',
        end_date: e.endDate?.toISOString().split('T')[0] || '',
        is_current: !e.endDate,
        description: pick(e.description, e.description_id).replace(/<[^>]*>/g, ''),
        achievements:
          isID && Array.isArray(e.achievements_id) && e.achievements_id.length > 0
            ? e.achievements_id
            : Array.isArray(e.achievements)
              ? e.achievements
              : [],
      })),
      educations: eduRecords.map((e) => ({
        title: e.title,
        company: e.company,
        location: e.location || '',
        start_date: e.startDate?.toISOString().split('T')[0] || '',
        end_date: e.endDate?.toISOString().split('T')[0] || '',
        description: pick(e.description, e.description_id).replace(/<[^>]*>/g, ''),
      })),
      certifications: portfolio.certifications,
    };

    const fileBuffer = await generatePptxBuffer(payload);

    const safeName = payload.owner.name.replace(/[^a-zA-Z0-9]/g, '_');
    const suffix = isID ? '_ID' : '_EN';
    const filename = `${safeName}_Portfolio_${new Date().getFullYear()}${suffix}.pptx`;

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Portfolio PPTX download error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}