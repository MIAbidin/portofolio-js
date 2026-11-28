// lib/auth.ts
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { rateLimit, ipFromHeader } from '@/lib/rate-limit';

// Type tambahan agar session.user.id dikenali TypeScript
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

// Escape karakter khusus regex agar input user tidak dianggap pola
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        name:     { label: 'Name',     type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.name || !credentials?.password) {
          throw new Error('Invalid credentials');
        }

        // Rate limit: maks 5 percobaan login per IP dalam 15 menit
        const ip = ipFromHeader(req?.headers?.['x-forwarded-for']);
        const limit = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
        if (!limit.ok) {
          throw new Error(`Too many attempts. Coba lagi dalam ${limit.retryAfterSec} detik`);
        }

        await dbConnect();

        const name = credentials.name.trim().slice(0, 100);
        const user = await User.findOne({
          name: { $regex: new RegExp(`^${escapeRegex(name)}$`, 'i') },
        });

        if (!user) throw new Error('Invalid credentials');

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) throw new Error('Invalid credentials');

        return {
          id:    user._id.toString(),
          name:  user.name,
          email: user.email,
        };
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id;
        token.name = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id   = token.id as string;
        session.user.name = token.name as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};