// scripts/set-admin-password.ts
import dns from 'dns';
// Paksa Node memakai DNS publik agar query SRV mongodb+srv:// berhasil
dns.setServers(['8.8.8.8', '1.1.1.1']);

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import User from '../models/User';

async function main() {
  const uri      = process.env.MONGODB_URI;
  const name     = process.env.ADMIN_NAME || 'Admin';
  const password = process.env.ADMIN_NEW_PASSWORD;

  if (!uri) throw new Error('MONGODB_URI belum ada di .env.local');
  if (!password || password.length < 12) {
    throw new Error('Isi ADMIN_NEW_PASSWORD (minimal 12 karakter) saat menjalankan script');
  }

  await mongoose.connect(uri);
  try {
    const hash = await bcrypt.hash(password, 12);
    const res  = await User.updateOne({ name }, { $set: { password: hash } });

    if (res.matchedCount === 0) console.log(`User "${name}" tidak ditemukan`);
    else console.log(`Password user "${name}" berhasil diperbarui`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});