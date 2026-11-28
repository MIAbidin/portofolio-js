import { MetadataRoute } from 'next';
import dbConnect from '@/lib/mongodb';
import Project from '@/models/Project';

const BASE_URL = 'https://miabidin.dev';

// Sitemap dibuat ulang paling lama setiap 1 jam
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/portfolio`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  try {
    await dbConnect();
    const projects = await Project.find({}, 'slug updatedAt').lean();

    const projectPages: MetadataRoute.Sitemap = projects.map((p: any) => ({
      url: `${BASE_URL}/portfolio/${p.slug}`,
      lastModified: p.updatedAt ?? new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    }));

    return [...staticPages, ...projectPages];
  } catch (err) {
    // Jika database gagal, tetap kirim halaman statis
    console.error('sitemap: gagal mengambil project', err);
    return staticPages;
  }
}