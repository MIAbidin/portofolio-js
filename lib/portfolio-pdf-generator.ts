/**
 * lib/portfolio-pdf-generator.ts
 * Portfolio PDF untuk download publik. Teks mengalir otomatis ke halaman
 * berikutnya, sehingga tidak ada teks yang keluar dari kotak.
 * Memakai pdfkit (sudah dipakai untuk CV).
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const PDFDocument = require('pdfkit');

export interface PortfolioPdfPayload {
  lang: 'en' | 'id';
  owner: {
    name: string; role: string; about: string;
    email: string; phone: string; location: string;
    github: string; linkedin: string; gpa: string;
  };
  experiences: {
    title: string; company: string; location: string;
    start_date: string; end_date: string; is_current: boolean;
    description: string; achievements: string[];
  }[];
  educations: {
    title: string; company: string; location: string;
    start_date: string; end_date: string;
    description: string; achievements: string[];
  }[];
  certifications: { name: string; issuer: string; year: string }[];
  skills: { name: string; category: 'hard' | 'soft' }[];
  projects: {
    title: string; description: string; short: string; category: string;
    tech_stack: string[]; github_url: string; demo_url: string; is_featured: boolean;
  }[];
}

type Lang = 'en' | 'id';

const LABELS = {
  en: {
    about: 'ABOUT ME', experience: 'WORK EXPERIENCE', education: 'EDUCATION',
    certs: 'CERTIFICATIONS', skills: 'SKILLS', hard: 'Technical', soft: 'Soft Skills',
    projects: 'SELECTED PROJECTS', other: 'OTHER PROJECTS', present: 'Present',
    gpa: 'GPA', tech: 'Tech Stack', github: 'GitHub', demo: 'Demo', generated: 'Generated',
  },
  id: {
    about: 'TENTANG SAYA', experience: 'PENGALAMAN KERJA', education: 'PENDIDIKAN',
    certs: 'SERTIFIKASI', skills: 'KEAHLIAN', hard: 'Teknis', soft: 'Non-Teknis',
    projects: 'PROYEK PILIHAN', other: 'PROYEK LAINNYA', present: 'Sekarang',
    gpa: 'IPK', tech: 'Teknologi', github: 'GitHub', demo: 'Demo', generated: 'Dibuat',
  },
} as const;

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
};

const M = 50;
const BLACK = '#111111';
const GRAY = '#555555';
const ACCENT = '#0a6e8a';

function fmtDate(str: string, lang: Lang): string {
  if (!str) return '';
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return `${MONTHS[lang][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function dateRange(start: string, end: string, isCurrent: boolean, lang: Lang): string {
  const s = fmtDate(start, lang);
  const e = isCurrent || !end ? LABELS[lang].present : fmtDate(end, lang);
  return [s, e].filter(Boolean).join(' – ');
}

function meta(...parts: (string | undefined | false)[]): string {
  return parts.filter(Boolean).join('  |  ');
}

export function generatePortfolioPdfBuffer(data: PortfolioPdfPayload): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const lang = data.lang;
    const T = LABELS[lang];
    const owner = data.owner;
    const chunks: Buffer[] = [];

    const doc = new PDFDocument({
      size: 'A4',
      margin: M,
      info: { Title: `Portfolio - ${owner.name}`, Author: owner.name },
    });
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(new Uint8Array(Buffer.concat(chunks))));
    doc.on('error', reject);

    const TW = doc.page.width - M * 2;

    const txt = (text: string, opts: Record<string, unknown> = {}) => {
      if (!text) return;
      doc.text(text, M, doc.y, { width: TW, ...opts });
    };

    const section = (title: string) => {
      doc.moveDown(0.8);
      doc.font('Helvetica-Bold').fontSize(11).fillColor(ACCENT);
      txt(title, { characterSpacing: 1 });
      const y = doc.y + 2;
      doc.moveTo(M, y).lineTo(M + TW, y).lineWidth(0.8).strokeColor(ACCENT).stroke();
      doc.moveDown(0.6);
    };

    const para = (text: string, size = 9.5) => {
      if (!text) return;
      doc.font('Helvetica').fontSize(size).fillColor(BLACK);
      txt(text, { align: 'justify', lineGap: 2 });
      doc.moveDown(0.4);
    };

    const bullet = (text: string) => {
      if (!text || !text.trim()) return;
      doc.font('Helvetica').fontSize(9.5).fillColor(BLACK);
      doc.text(`•  ${text.trim()}`, M + 8, doc.y, { width: TW - 8 });
      doc.moveDown(0.15);
    };

    const entry = (title: string, metaLine: string) => {
      doc.font('Helvetica-Bold').fontSize(10.5).fillColor(BLACK);
      txt(title);
      if (metaLine) {
        doc.font('Helvetica').fontSize(8.5).fillColor(GRAY);
        txt(metaLine);
      }
      doc.moveDown(0.3);
    };

    // ── HEADER ───────────────────────────────────────────────────────────────
    doc.font('Helvetica-Bold').fontSize(22).fillColor(BLACK);
    txt(owner.name, { align: 'center' });
    if (owner.role) {
      doc.font('Helvetica-Oblique').fontSize(12).fillColor(ACCENT);
      txt(owner.role, { align: 'center' });
    }
    const contact = [
      owner.email,
      owner.phone,
      owner.location,
      owner.linkedin.replace(/https?:\/\/(www\.)?/g, ''),
      owner.github.replace(/https?:\/\/(www\.)?/g, ''),
    ].filter(Boolean).join('   |   ');
    if (contact) {
      doc.font('Helvetica').fontSize(8.5).fillColor(GRAY);
      txt(contact, { align: 'center' });
    }
    doc.moveDown(0.5);
    const divY = doc.y;
    doc.moveTo(M, divY).lineTo(M + TW, divY).lineWidth(2).strokeColor(BLACK).stroke();
    doc.moveDown(0.5);

    // ── ABOUT ────────────────────────────────────────────────────────────────
    if (owner.about) {
      section(T.about);
      owner.about.split(/\n\n+/).forEach(p => para(p.replace(/\n/g, ' ').trim()));
    }

    // ── EXPERIENCE ───────────────────────────────────────────────────────────
    if (data.experiences.length) {
      section(T.experience);
      data.experiences.forEach(exp => {
        entry(exp.title, meta(exp.company, exp.location, dateRange(exp.start_date, exp.end_date, exp.is_current, lang)));
        const items = exp.achievements.length ? exp.achievements : (exp.description ? [exp.description] : []);
        items.forEach(bullet);
        doc.moveDown(0.5);
      });
    }

    // ── EDUCATION ────────────────────────────────────────────────────────────
    if (data.educations.length) {
      section(T.education);
      data.educations.forEach(edu => {
        const gpa = owner.gpa && owner.gpa !== '—' ? `${T.gpa}: ${owner.gpa}/4.00` : '';
        entry(edu.title, meta(edu.company, edu.location, dateRange(edu.start_date, edu.end_date, false, lang), gpa));
        const items = edu.achievements.length ? edu.achievements : (edu.description ? [edu.description] : []);
        items.forEach(bullet);
        doc.moveDown(0.5);
      });
    }

    // ── CERTIFICATIONS ───────────────────────────────────────────────────────
    if (data.certifications.length) {
      section(T.certs);
      data.certifications.forEach(c => {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(BLACK);
        txt(c.name);
        const sub = [c.issuer, c.year].filter(Boolean).join(' — ');
        if (sub) {
          doc.font('Helvetica').fontSize(8.5).fillColor(GRAY);
          txt(sub);
        }
        doc.moveDown(0.3);
      });
    }

    // ── SKILLS ───────────────────────────────────────────────────────────────
    const hard = data.skills.filter(s => s.category === 'hard').map(s => s.name);
    const soft = data.skills.filter(s => s.category === 'soft').map(s => s.name);
    if (hard.length || soft.length) {
      section(T.skills);
      if (hard.length) para(`${T.hard}: ${hard.join('  •  ')}`);
      if (soft.length) para(`${T.soft}: ${soft.join('  •  ')}`);
    }

    // ── FEATURED PROJECTS ────────────────────────────────────────────────────
    const featured = data.projects.filter(p => p.is_featured).slice(0, 6);
    if (featured.length) {
      section(T.projects);
      featured.forEach(p => {
        doc.font('Helvetica-Bold').fontSize(10.5).fillColor(BLACK);
        txt(p.title);
        para(p.description.replace(/\n/g, ' ').trim());
        if (p.tech_stack.length) {
          doc.font('Helvetica').fontSize(8.5).fillColor(GRAY);
          txt(`${T.tech}: ${p.tech_stack.join(', ')}`);
        }
        const links = [
          p.github_url && `${T.github}: ${p.github_url}`,
          p.demo_url && `${T.demo}: ${p.demo_url}`,
        ].filter(Boolean).join('   |   ');
        if (links) {
          doc.font('Helvetica').fontSize(8).fillColor(GRAY);
          txt(links);
        }
        doc.moveDown(0.6);
      });
    }

    // ── OTHER PROJECTS ───────────────────────────────────────────────────────
    const others = data.projects.filter(p => !p.is_featured);
    if (others.length) {
      section(T.other);
      others.forEach(p => {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(BLACK);
        txt(p.title);
        const sub = p.short || p.description;
        if (sub) {
          doc.font('Helvetica').fontSize(8.5).fillColor(GRAY);
          txt(sub.replace(/\n/g, ' ').trim());
        }
        doc.moveDown(0.35);
      });
    }

    // ── FOOTER ───────────────────────────────────────────────────────────────
    doc.moveDown(1);
    doc.font('Helvetica').fontSize(7.5).fillColor(GRAY);
    txt(`${T.generated}: ${new Date().toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' })}`, { align: 'center' });

    doc.end();
  });
}