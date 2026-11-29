import { KATEGORI } from '../data/seed'

/** Kelompokkan layanan per kategori pengguna (urutan mengikuti KATEGORI), kelompok kosong dibuang. */
export function kelompokPerKategori(list) {
  return KATEGORI.map((k) => ({ ...k, items: list.filter((l) => l.kategori === k.id) })).filter((g) => g.items.length)
}
