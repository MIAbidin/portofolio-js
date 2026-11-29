// lib/pptx-labels.ts
// Label teks untuk slide PPTX. Tambah atau ubah teks di sini saja.

export type Lang = 'en' | 'id';

export interface PptxLabels {
  aboutChip: string;
  aboutTitle: string;
  availableForHire: string;
  careerChip: string;
  workTitle: string;
  present: string;
  educationChip: string;
  educationTitle: string;
  graduation: string;
  capabilitiesChip: string;
  arsenalTitle: string;
  hardSkills: string;
  softSkills: string;
  connectChip: string;
  connectTitle: string;
  connectSub: string;
  connectFooter: string;
}

const EN: PptxLabels = {
  aboutChip: 'ABOUT ME',
  aboutTitle: 'About Me',
  availableForHire: 'AVAILABLE FOR HIRE',
  careerChip: 'CAREER',
  workTitle: 'Work Experience',
  present: 'Present',
  educationChip: 'EDUCATION',
  educationTitle: 'Education &\nCertifications',
  graduation: 'Graduation',
  capabilitiesChip: 'CAPABILITIES',
  arsenalTitle: 'Technical Arsenal',
  hardSkills: 'Hard Skills',
  softSkills: 'Soft Skills',
  connectChip: "LET'S CONNECT",
  connectTitle: 'Got a project in mind?',
  connectSub: "Let's discuss and turn your ideas into real solutions.",
  connectFooter: 'Open to full-time roles, internships, freelance projects & collaborations.',
};

const ID: PptxLabels = {
  aboutChip: 'TENTANG SAYA',
  aboutTitle: 'Tentang Saya',
  availableForHire: 'TERSEDIA UNTUK BEKERJA',
  careerChip: 'KARIER',
  workTitle: 'Pengalaman Kerja',
  present: 'Sekarang',
  educationChip: 'PENDIDIKAN',
  educationTitle: 'Pendidikan &\nSertifikasi',
  graduation: 'Lulus',
  capabilitiesChip: 'KEMAMPUAN',
  arsenalTitle: 'Keahlian Teknis',
  hardSkills: 'Keahlian Teknis',
  softSkills: 'Keahlian Non-Teknis',
  connectChip: 'MARI TERHUBUNG',
  connectTitle: 'Punya proyek dalam pikiran?',
  connectSub: 'Mari diskusi dan wujudkan ide kamu menjadi solusi nyata.',
  connectFooter: 'Terbuka untuk posisi full-time, magang, proyek freelance, dan kolaborasi.',
};

export function getPptxLabels(lang: Lang): PptxLabels {
  return lang === 'id' ? ID : EN;
}