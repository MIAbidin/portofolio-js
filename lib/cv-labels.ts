// lib/cv-labels.ts
// Label bahasa untuk CV. Ubah teks di sini saja.

export type CvLang = 'en' | 'id';

export interface CvLabels {
  summary: string;
  education: string;
  experience: string;
  certifications: string;
  projects: string;
  skills: string;
  techSkills: string;
  softSkills: string;
  techStack: string;
  present: string;
  gpa: string;
  github: string;
  demo: string;
}

export const CV_LABELS: Record<CvLang, CvLabels> = {
  en: {
    summary: 'PROFESSIONAL SUMMARY',
    education: 'EDUCATION',
    experience: 'WORK EXPERIENCE',
    certifications: 'CERTIFICATIONS',
    projects: 'SELECTED PROJECTS',
    skills: 'KEY SKILLS',
    techSkills: 'Technical Skills',
    softSkills: 'Soft Skills',
    techStack: 'Tech Stack',
    present: 'Present',
    gpa: 'GPA',
    github: 'GitHub',
    demo: 'Demo',
  },
  id: {
    summary: 'RINGKASAN PROFESIONAL',
    education: 'PENDIDIKAN',
    experience: 'PENGALAMAN KERJA',
    certifications: 'SERTIFIKASI',
    projects: 'PROYEK PILIHAN',
    skills: 'KEAHLIAN UTAMA',
    techSkills: 'Keahlian Teknis',
    softSkills: 'Keahlian Non-Teknis',
    techStack: 'Teknologi',
    present: 'Sekarang',
    gpa: 'IPK',
    github: 'GitHub',
    demo: 'Demo',
  },
};