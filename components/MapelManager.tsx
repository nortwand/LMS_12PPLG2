"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { showAlert, showConfirm } from "@/lib/dialog";
import {
  getMapelUsageDescription,
  getMapelUsageTotal,
  MAX_MAPEL_NAME_LENGTH,
} from "@/lib/mapel";

interface MapelData {
  id: string;
  nama: string;
  _count: {
    kelasGuruMapel: number;
    asesmen: number;
    tugas: number;
  };
  kelasGuruMapel?: {
    kelas: { id: string; judul: string };
    guru: { id: string; nama: string };
  }[];
}

export default function MapelManager() {
  const pathname = usePathname();
  const [mapelList, setMapelList] = useState<MapelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingMapel, setEditingMapel] = useState<MapelData | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [nama, setNama] = useState("");
  const guruAccountsHref = pathname === "/admin" ? "/admin?tab=GURU" : "/super-admin?tab=GURU";

  useEffect(() => {
    void loadMapel();
  }, []);

  async function loadMapel() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/mapel");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Gagal memuat daftar Mapel.");
      setMapelList(payload.data ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memuat daftar Mapel.");
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingMapel(null);
    setNama("");
    setError("");
    setFormOpen(true);
  }

  function openEdit(mapel: MapelData) {
    setEditingMapel(mapel);
    setNama(mapel.nama);
    setError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingMapel(null);
    setNama("");
    setError("");
  }

  async function saveMapel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = nama.trim();
    if (!cleanName || cleanName.length > MAX_MAPEL_NAME_LENGTH) {
      setError(`Nama Mapel wajib diisi dan maksimal ${MAX_MAPEL_NAME_LENGTH} karakter.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const response = await fetch(editingMapel ? `/api/mapel/${editingMapel.id}` : "/api/mapel", {
        method: editingMapel ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: cleanName }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Mapel gagal disimpan.");

      closeForm();
      await loadMapel();
      await showAlert(payload.message ?? "Mapel berhasil disimpan.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Mapel gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMapel(mapel: MapelData) {
    const usageTotal = getMapelUsageTotal(mapel._count);
    if (usageTotal > 0) {
      await showAlert(`Mapel masih digunakan: ${getMapelUsageDescription(mapel._count)}. Relasi harus dipertahankan.`);
      return;
    }
    if (!(await showConfirm(`Hapus Mapel "${mapel.nama}"? Tindakan ini tidak dapat dibatalkan.`))) return;

    try {
      const response = await fetch(`/api/mapel/${mapel.id}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Mapel gagal dihapus.");
      await loadMapel();
      await showAlert(payload.message ?? "Mapel berhasil dihapus.");
    } catch (reason) {
      await showAlert(reason instanceof Error ? reason.message : "Mapel gagal dihapus.");
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Pengaturan Mata Pelajaran</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Kelola nama Mapel dan lihat penggunaannya di kelas, asesmen, dan tugas.</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Penugasan Mapel ke guru dan kelas dikelola melalui{" "}
            <Link href={guruAccountsHref} className="font-medium text-[var(--link)] hover:underline">Daftar Akun Guru</Link>.
          </p>
        </div>
        <Button onClick={openCreate}>+ Tambah Mapel</Button>
      </header>

      {error && !editingMapel && (
        <p role="alert" className="rounded-md border border-[var(--danger)] bg-[var(--tint)] p-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        {loading ? (
          <p role="status" className="p-5 text-sm text-[var(--muted)]">Memuat daftar Mapel...</p>
        ) : mapelList.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-medium">Belum ada Mata Pelajaran</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Tambahkan Mapel agar dapat dipilih saat mengelola akun guru, asesmen, dan tugas.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {mapelList.map((mapel) => {
              const usageTotal = getMapelUsageTotal(mapel._count);
              const kelas = [...new Map((mapel.kelasGuruMapel ?? []).map((assignment) => [assignment.kelas.id, assignment.kelas])).values()];
              const guru = [...new Map((mapel.kelasGuruMapel ?? []).map((assignment) => [assignment.guru.id, assignment.guru])).values()];
              return (
                <li key={mapel.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words font-semibold">{mapel.nama}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {getMapelUsageDescription(mapel._count)}
                    </p>
                    {(kelas.length > 0 || guru.length > 0) && (
                      <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                        <p className="min-w-0"><span className="font-semibold">Kelas: </span><span className="text-[var(--muted)]">{kelas.map((item) => item.judul).join(", ") || "-"}</span></p>
                        <p className="min-w-0"><span className="font-semibold">Guru: </span><span className="text-[var(--muted)]">{guru.map((item) => item.nama).join(", ") || "-"}</span></p>
                      </div>
                    )}
                    {usageTotal > 0 && (
                      <p className="mt-2 text-xs text-[var(--muted)]">Mapel yang sudah digunakan tidak dapat dihapus agar relasi dan data pembelajaran tetap utuh.</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(mapel)}>Ubah</Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={usageTotal > 0}
                      title={usageTotal > 0 ? "Mapel masih digunakan" : "Hapus Mapel"}
                      onClick={() => void deleteMapel(mapel)}
                    >
                      Hapus
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingMapel ? "Ubah Mata Pelajaran" : "Tambah Mata Pelajaran"}
      >
        <form onSubmit={saveMapel} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-md border border-[var(--danger)] bg-[var(--tint)] p-3 text-sm text-[var(--danger)]">
              {error}
            </p>
          )}
          <Input
            label="Nama Mata Pelajaran"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
            required
            maxLength={MAX_MAPEL_NAME_LENGTH}
            autoFocus
            placeholder="Contoh: Matematika"
          />
          <p className="-mt-2 text-xs text-[var(--muted)]">Nama harus unik, maksimal {MAX_MAPEL_NAME_LENGTH} karakter. Perubahan nama tidak memutus relasi yang sudah ada.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={closeForm}>Batal</Button>
            <Button type="submit" loading={saving}>{editingMapel ? "Simpan Perubahan" : "Tambah Mapel"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
