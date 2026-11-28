// app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Message from '@/models/Message';
import { requireAdmin } from '@/lib/auth-guard';
import { rateLimit, ipFromHeader } from '@/lib/rate-limit';
import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 100, email: 100, subject: 200, message: 2000 };

/**
 * GET /api/messages — hanya admin
 */
export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const isRead = searchParams.get('isRead');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const order  = searchParams.get('order') === 'asc' ? 1 : -1;
    const limit  = parseInt(searchParams.get('limit') || '0');
    const page   = parseInt(searchParams.get('page') || '1');

    const query: Record<string, unknown> = {};
    if (isRead === 'true')  query.isRead = true;
    if (isRead === 'false') query.isRead = false;

    const totalCount = await Message.countDocuments(query);

    let messagesQuery = Message.find(query).sort({ [sortBy]: order });
    if (limit > 0) {
      messagesQuery = messagesQuery.skip((page - 1) * limit).limit(limit);
    }

    const messages    = await messagesQuery.lean();
    const unreadCount = await Message.countDocuments({ isRead: false });

    return NextResponse.json({
      success: true,
      count: messages.length,
      totalCount,
      unreadCount,
      page: limit > 0 ? page : 1,
      totalPages: limit > 0 ? Math.ceil(totalCount / limit) : 1,
      data: messages,
    });
  } catch (error: any) {
    console.error('GET /api/messages error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/messages — publik (form kontak)
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Rate limit: maks 5 pesan per IP dalam 10 menit
    const ip = ipFromHeader(request.headers.get('x-forwarded-for'));
    const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, error: 'Terlalu banyak pesan. Coba lagi beberapa menit lagi.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Data tidak valid' }, { status: 400 });
    }

    // 2. Honeypot: field "website" tersembunyi. Jika terisi, berarti bot.
    //    Balas sukses palsu agar bot tidak tahu dan tidak mencoba lagi.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return NextResponse.json({ success: true, message: 'Message sent successfully' }, { status: 201 });
    }

    // 3. Ambil dan bersihkan field
    const senderName  = typeof body.senderName  === 'string' ? body.senderName.trim()  : '';
    const senderEmail = typeof body.senderEmail === 'string' ? body.senderEmail.trim().toLowerCase() : '';
    const subject     = typeof body.subject     === 'string' ? body.subject.trim()     : '';
    const message     = typeof body.message     === 'string' ? body.message.trim()     : '';

    // 4. Validasi di server
    if (!senderName)
      return NextResponse.json({ success: false, error: 'Nama wajib diisi' }, { status: 400 });
    if (senderName.length > LIMITS.name)
      return NextResponse.json({ success: false, error: `Nama maksimal ${LIMITS.name} karakter` }, { status: 400 });

    if (!senderEmail)
      return NextResponse.json({ success: false, error: 'Email wajib diisi' }, { status: 400 });
    if (senderEmail.length > LIMITS.email || !EMAIL_RE.test(senderEmail))
      return NextResponse.json({ success: false, error: 'Format email tidak valid' }, { status: 400 });

    if (subject.length > LIMITS.subject)
      return NextResponse.json({ success: false, error: `Subjek maksimal ${LIMITS.subject} karakter` }, { status: 400 });

    if (!message)
      return NextResponse.json({ success: false, error: 'Pesan wajib diisi' }, { status: 400 });
    if (message.length < 10)
      return NextResponse.json({ success: false, error: 'Pesan minimal 10 karakter' }, { status: 400 });
    if (message.length > LIMITS.message)
      return NextResponse.json({ success: false, error: `Pesan maksimal ${LIMITS.message} karakter` }, { status: 400 });

    // 5. Simpan dulu ke database
    await dbConnect();
    const newMessage = await Message.create({
      senderName,
      senderEmail,
      subject: subject || null,
      message,
      isRead: false,
    });

    // 6. Kirim notifikasi email terpisah. Jika gagal, pesan tetap tersimpan dan respons tetap sukses.
    try {
      await notifyByEmail({ senderName, senderEmail, subject, message });
    } catch (err) {
      console.error('Email notifikasi gagal (pesan tetap tersimpan):', err);
    }

    return NextResponse.json(
      { success: true, message: 'Message sent successfully', data: { _id: newMessage._id } },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/messages error:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json({ success: false, error: 'Data tidak valid' }, { status: 400 });
    }
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

/**
 * Kirim email notifikasi ke admin. Dilewati otomatis jika env belum diisi.
 */
async function notifyByEmail(msg: {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}) {
  const { EMAIL_SERVER, EMAIL_FROM, EMAIL_TO } = process.env;
  if (!EMAIL_SERVER || !EMAIL_FROM || !EMAIL_TO) return;

  const transporter = nodemailer.createTransport(EMAIL_SERVER);
  await transporter.sendMail({
    from: EMAIL_FROM,
    to: EMAIL_TO,
    replyTo: msg.senderEmail,
    subject: `Pesan baru: ${msg.subject || '(tanpa subjek)'}`,
    text: `Dari: ${msg.senderName} <${msg.senderEmail}>\n\n${msg.message}`,
  });
}