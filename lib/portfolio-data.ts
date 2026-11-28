// lib/portfolio-data.ts
import dbConnect from '@/lib/mongodb';
import Setting from '@/models/Setting';
import Certification from '@/models/Certification';

export async function loadPortfolioData() {
  await dbConnect();

  const [settings, certs] = await Promise.all([
    Setting.find({}).lean(),
    Certification.find({ isActive: true }).sort({ order: 1, year: -1 }).lean(),
  ]);

  const sm: Record<string, any> = Object.fromEntries(
    settings.map((s: any) => [s.key, s])
  );

  return {
    gpa:          sm.gpa?.value              || '',
    headlineRole:   sm.headline_role?.value    || '',
    headlineRoleId: sm.headline_role_id?.value || sm.headline_role?.value || '',
    certifications: certs.map((c: any) => ({
      name:   c.name   || '',
      issuer: c.issuer || '',
      year:   c.year   || '',
    })),
  };
}