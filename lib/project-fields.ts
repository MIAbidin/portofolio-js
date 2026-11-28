// lib/project-fields.ts
export const PROJECT_FIELDS = [
  'title', 'slug', 'categoryId', 'imagePath', 'gallery', 'techStack',
  'githubUrl', 'demoUrl', 'isFeatured', 'order', 'completedAt',
  'description', 'shortDescription', 'description_id', 'shortDescription_id',
] as const;

/** Hanya ambil field yang boleh diubah dari body request. */
export function pickProjectFields(body: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of PROJECT_FIELDS) {
    if (key in body) out[key] = body[key];
  }
  return out;
}