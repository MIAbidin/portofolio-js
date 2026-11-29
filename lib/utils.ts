// lib/utils.ts
// Fungsi bantu umum yang dipakai lintas route.

/**
 * Escape karakter khusus regex supaya input user diperlakukan sebagai teks biasa.
 * Contoh: "C++" menjadi "C\+\+".
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Escape karakter HTML supaya teks dari user aman dirender sebagai innerHTML.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}