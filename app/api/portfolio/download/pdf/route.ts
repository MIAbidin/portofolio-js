/**
 * app/api/portfolio/download/pdf/route.ts
 * Portfolio PDF untuk publik. Mendukung ?lang=en (default) dan ?lang=id.
 */

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';
import Skill from '@/models/Skill';
import Experience from '@/models/Experience';
import Setting from '@/models/Setting';
import { loadPortfolioData } from '@/lib/portfolio-data';
import { generatePortfolioPdfBuffer, type PortfolioPdfPayload } from '@/lib/portfolio-pdf-generator';

export async function GET(request: NextRequest) {
  try {
    const lang: 'en' | 'id' =
      new URL(request.url).searchParams.get('lang') === 'id' ? 'id' : 'en';
    const isID = lang === 'id';

    await dbConnect();

    const [portfolio, settings, projects, skills, workExps, eduRecords] = await Promise.all([
      loadPortfolioData(),
      Setting.find({}).lean(),
      Project.find({}).populate('categoryId').sort({ isFeatured: -1, order: 1 }).lean(),
      Skill.find({}).sort({ category: 1, order: 1 }).lean(),
      Experience.find({ type: 'work' }).sort({ startDate: -1 }).lean(),
      Experience.find({ type: 'education' }).sort({ startDate: -1 }).lean(),
    ]);

    const sm: Record<string, { value: string; value_id?: string }> = Object.fromEntries(
      settings.map((s) => [s.key, s])
    );

    const val = (key: string) => {
      const s = sm[key];
      if (!s) return '';
      return isID && s.value_id ? s.value_id : s.value || '';
    };
    const pick = (en?: string, id?: string) => (isID && id ? id : en || '');
    const strip = (s?: string) => (s || '').replace(/<[^>]*>/g, '');
    const toDate = (d?: Date | null) => (d ? d.toISOString().split('T')[0] : '');

    const payload: PortfolioPdfPayload = {
      lang,
      owner: {
        name: val('hero_title') || 'Muhammad Irfan Abidin',
        role: isID
          ? portfolio.headlineRoleId || portfolio.headlineRole
          : portfolio.headlineRole || 'IT Support & Full Stack Developer',
        about: val('about_text'),
        email: val('contact_email'),
        phone: val('contact_phone'),
        location: val('contact_location'),
        github: val('social_github'),
        linkedin: val('social_linkedin'),
        gpa: portfolio.gpa,
      },
      experiences: workExps.map((e) => ({
        title: e.title,
        company: e.company,
        location: e.location || '',
        start_date: toDate(e.startDate),
        end_date: toDate(e.endDate),
        is_current: !e.endDate,
        description: strip(pick(e.description, e.description_id)),
        achievements:
          isID && e.achievements_id?.length ? e.achievements_id : e.achievements || [],
      })),
      educations: eduRecords.map((e) => ({
        title: e.title,
        company: e.company,
        location: e.location || '',
        start_date: toDate(e.startDate),
        end_date: toDate(e.endDate),
        description: strip(pick(e.description, e.description_id)),
        achievements:
          isID && e.achievements_id?.length ? e.achievements_id : e.achievements || [],
      })),
      certifications: portfolio.certifications,
      skills: skills.map((s) => ({ name: s.name, category: s.category })),
      projects: projects.map((p) => ({
        title: p.title,
        description: strip(pick(p.description, p.description_id)),
        short: strip(pick(p.shortDescription, p.shortDescription_id)),
        category: (p.categoryId as { name?: string } | null)?.name || '',
        tech_stack: p.techStack || [],
        github_url: p.githubUrl || '',
        demo_url: p.demoUrl || '',
        is_featured: p.isFeatured,
      })),
    };

    const fileBuffer = await generatePortfolioPdfBuffer(payload);

    const safeName = payload.owner.name.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${safeName}_Portfolio_${new Date().getFullYear()}_${lang.toUpperCase()}.pdf`;

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Portfolio PDF download error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}