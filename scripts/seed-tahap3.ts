// scripts/seed-tahap3.ts
import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']); // workaround DNS SRV seperti sebelumnya

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import Setting from '../models/Setting';
import Certification from '../models/Certification';

const ROLE = 'IT Support & Full Stack Developer';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI belum ada di .env.local');

  await mongoose.connect(uri);
  try {
    // Settings: hanya dibuat jika belum ada (nilai yang sudah diubah tidak tertimpa)
    const settings = [
      { key: 'gpa',              value: '3.83', value_id: '3.83', type: 'text' },
      { key: 'headline_role',    value: ROLE,   value_id: ROLE,   type: 'text' },
      { key: 'headline_role_id', value: ROLE,   value_id: ROLE,   type: 'text' },
    ];
    for (const s of settings) {
      const { key, ...rest } = s;
      await Setting.updateOne({ key }, { $setOnInsert: rest }, { upsert: true });
    }
    console.log('Settings: gpa, headline_role, headline_role_id siap');

    // Sertifikat: hanya diisi jika tabel masih kosong
    const count = await Certification.countDocuments();
    if (count === 0) {
      await Certification.insertMany([
        { name: 'Networking & Cybersecurity Basic', issuer: 'Cisco Academy',             year: '2024', order: 1, isActive: true },
        { name: 'Front End & Back End Web',         issuer: 'MSIB Batch 6',             year: '2024', order: 2, isActive: true },
        { name: 'Machine Learning Engineer',        issuer: 'DBS Foundation Coding Camp', year: '2024', order: 3, isActive: true },
        { name: 'Data Science',                     issuer: 'Dicoding Indonesia',       year: '2025', order: 4, isActive: true },
      ]);
      console.log('Sertifikat: 4 data ditambahkan');
    } else {
      console.log(`Sertifikat: sudah ada ${count} data, dilewati`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});