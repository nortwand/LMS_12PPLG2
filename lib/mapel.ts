export const MAX_MAPEL_NAME_LENGTH = 191;

export function normalizeMapelName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const nama = value.trim();
  if (!nama || nama.length > MAX_MAPEL_NAME_LENGTH) return null;
  return nama;
}

export function getMapelUsageTotal(counts: {
  kelasGuruMapel: number;
  asesmen: number;
  tugas: number;
}) {
  return counts.kelasGuruMapel + counts.asesmen + counts.tugas;
}

export function getMapelUsageDescription(counts: {
  kelasGuruMapel: number;
  asesmen: number;
  tugas: number;
}) {
  return [
    `${counts.kelasGuruMapel} penugasan guru-kelas`,
    `${counts.asesmen} asesmen`,
    `${counts.tugas} tugas`,
  ].join(", ");
}
