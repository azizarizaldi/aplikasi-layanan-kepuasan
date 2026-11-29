// Satu pintu akses data. Ganti adapter di sini saat pindah ke backend (Fase 2).
import { localAdapter } from './localAdapter'

export const repo = localAdapter
