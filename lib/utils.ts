// lib/utils.ts
// Fungsi bantu umum yang dipakai lintas route.

/**
 * Escape karakter khusus regex supaya input user diperlakukan sebagai teks biasa.
 * Contoh: "C++" menjadi "C\+\+".
 */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}