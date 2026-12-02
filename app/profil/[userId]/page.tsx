// app/profil/[userId]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import ModalEditProfil from "@/components/ModalEditProfil";
import { Avatar, Btn, STYLES, ThemeToggle } from "@/app/guru/_ui";

type Role = "SUPER_ADMIN" | "ADMIN" | "KEPSEK" | "KURIKULUM" | "GURU" | "SISWA";

interface ProfilData {
  id: string;
  nama: string;
  role: Role;
  fotoProfil: string | null;
  deskripsi: string | null;
  jenisKelamin: string | null;
  rombel: string | null;
  jurusan: string | null;
  mapel: string[];
  nis: string | null;
  nik: string | null;
  isSelf: boolean;
}

const roleLabel: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  KEPSEK: "Kepsek",
  KURIKULUM: "Kurikulum",
  GURU: "Guru",
  SISWA: "Siswa",
};

// ---- sidebar nav per role viewer ----
type AdminTab = "DASHBOARD" | "KELAS" | "AKUN" | "MAPEL" | "PERFORMA" | "ASESMEN" | "TUGAS" | "MATERI";
type GuruSiswaNav = "DASHBOARD" | "KELAS" | "ASESMEN" | "TUGAS" | "PERFORMA" | "MATERI" | "PROFILE";

const ADMIN_TABS: { key: AdminTab; label: string }[] = [
  { key: "DASHBOARD", label: "Dashboard" },
  { key: "KELAS", label: "Buat Kelas" },
  { key: "AKUN", label: "Daftar Akun" },
  { key: "MAPEL", label: "Mata Pelajaran" },
  { key: "PERFORMA", label: "Performa Akademik" },
];
const SUPER_ADMIN_TABS: { key: AdminTab; label: string }[] = [
  ...ADMIN_TABS,
  { key: "ASESMEN", label: "Asesmen" },
  { key: "TUGAS", label: "Tugas" },
  { key: "MATERI", label: "Materi" },
];
type KepsekTab = "DASHBOARD" | "KELAS" | "AKUN" | "PERFORMA";
const KEPSEK_TABS: { key: KepsekTab; label: string; href: string }[] = [
  { key: "DASHBOARD", label: "Dashboard", href: "/kepsek" },
  { key: "KELAS", label: "Kelas", href: "/kepsek?tab=KELAS" },
  { key: "AKUN", label: "Daftar Akun", href: "/kepsek?tab=AKUN" },
  { key: "PERFORMA", label: "Performa Akademik", href: "/kepsek?tab=PERFORMA" },
];
const KURIKULUM_TABS: { key: KepsekTab; label: string; href: string }[] = [
  { key: "DASHBOARD", label: "Dashboard", href: "/kurikulum" },
  { key: "KELAS", label: "Kelas", href: "/kurikulum?tab=KELAS" },
  { key: "AKUN", label: "Daftar Akun", href: "/kurikulum?tab=AKUN" },
  { key: "PERFORMA", label: "Performa Akademik", href: "/kurikulum?tab=PERFORMA" },
];

type KepsekNav = KepsekTab;

function KepsekIcon({ nav }: { nav: KepsekNav }) {
  const paths: Record<KepsekNav, React.ReactNode> = {
    DASHBOARD: <path d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z" />,
    KELAS: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />,
    AKUN: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6" />,
    PERFORMA: <path d="M4 19V5M4 19h17M8 16v-4M13 16V8M18 16V4" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] flex-shrink-0">
      {paths[nav]}
    </svg>
  );
}

function GuruSiswaIcon({ nav }: { nav: GuruSiswaNav }) {
  const paths: Record<GuruSiswaNav, React.ReactNode> = {
    DASHBOARD: <path d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z" />,
    KELAS: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />,
    ASESMEN: <path d="M12 2l3 6 6.5.9-4.7 4.6L18 20l-6-3.4L6 20l1.2-6.5L2.5 8.9 9 8l3-6Z" />,
    TUGAS: <path d="M9 3h6l1 3H8l1-3ZM6 6h12v15H6zM9 11h6M9 15h6" />,
    PERFORMA: <path d="M4 19V5M4 19h16M8 16v-5M12 16V8M16 16V4" />,
    MATERI: <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H18a2 2 0 0 1 2 2v11.5A2.5 2.5 0 0 1 17.5 19H7.5A2.5 2.5 0 0 1 5 16.5v-11ZM8 7h8M8 11h8M8 15h5" />,
    PROFILE: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] flex-shrink-0">
      {paths[nav]}
    </svg>
  );
}
function AdminIcon({ tab }: { tab: AdminTab }) {
  const paths: Record<AdminTab, React.ReactNode> = {
    DASHBOARD: <path d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z" />,
    KELAS: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />,
    AKUN: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6" />,
    MAPEL: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12ZM8 7h8M8 11h8M8 15h5" />,
    PERFORMA: <path d="M4 19V5M4 19h17M8 16v-4M13 16V8M18 16V4" />,
    ASESMEN: <path d="M12 2l3 6 6.5.9-4.7 4.6L18 20l-6-3.4L6 20l1.2-6.5L2.5 8.9 9 8l3-6Z" />,
    TUGAS: <path d="M9 3h6l1 3H8l1-3ZM6 6h12v15H6zM9 11h6M9 15h6" />,
    MATERI: <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H18a2 2 0 0 1 2 2v11.5A2.5 2.5 0 0 1 17.5 19H7.5A2.5 2.5 0 0 1 5 16.5v-11ZM8 7h8M8 11h8M8 15h5" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] flex-shrink-0">
      {paths[tab]}
    </svg>
  );
}

export default function ProfilPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;

  const [me, setMe] = useState<{ id: string; nama: string; role: Role; fotoProfil: string | null } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [profil, setProfil] = useState<ProfilData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data) => setMe(data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProfil();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  async function loadProfil() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/profil/${userId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memuat profil.");
        setLoading(false);
        return;
      }
      setProfil(data.data);
    } catch {
      setError("Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  }

  function navigateAdminTab(tab: AdminTab) {
    const root = me?.role === "SUPER_ADMIN" ? "/super-admin" : "/admin";
    if (tab === "DASHBOARD") {
      router.push(root);
    } else if (me?.role === "SUPER_ADMIN" && (tab === "ASESMEN" || tab === "TUGAS" || tab === "MATERI")) {
      router.push(`${root}/${tab.toLowerCase()}`);
    } else {
      router.push(`${root}?tab=${tab}`);
    }
  }

  const dashboardLabel = me
    ? me.role === "ADMIN"
      ? "Dashboard Admin"
      : me.role === "SUPER_ADMIN"
      ? "Dashboard Super Admin"
      : me.role === "KEPSEK"
      ? "Dashboard Kepsek"
      : me.role === "KURIKULUM"
      ? "Dashboard Kurikulum"
      : me.role === "GURU"
      ? "Dashboard Guru"
      : "Dashboard Siswa"
    : "Dashboard";
  const dashboardHref = me
    ? me.role === "SUPER_ADMIN"
      ? "/super-admin"
      : me.role === "ADMIN"
      ? "/admin"
      : me.role === "KEPSEK"
      ? "/kepsek"
      : me.role === "KURIKULUM"
      ? "/kurikulum"
      : me.role === "GURU"
      ? "/guru"
      : "/siswa"
    : "/";

  const isSiswa = profil?.role === "SISWA";
  const isGuru = profil?.role === "GURU";

  return (
    <div className="lp flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]" style={{ fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}>
      <style>{STYLES}</style>
      <header className="no-print sticky top-0 z-40 h-14 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="flex h-full items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((value) => !value)}
              aria-label="Buka menu"
              aria-expanded={sidebarOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md hover:bg-[var(--tint)] lg:hidden"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="h-5 w-5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button type="button" onClick={() => setSidebarCollapsed((value) => !value)} aria-label={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"} aria-expanded={!sidebarCollapsed} className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-md hover:bg-[var(--tint)] lg:flex">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="h-5 w-5">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href={dashboardHref} className="text-base font-semibold tracking-tight">Studify</Link>
            <span className="hidden text-sm text-[var(--muted)] sm:inline">/ Profil</span>
          </div>

          <div className="flex items-center gap-3">
            {me && (
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium">{me.nama}</p>
                <p className="text-xs text-[var(--muted)]">{me.role}</p>
              </div>
            )}
            <div className="hidden sm:block"><Avatar src={me?.fotoProfil} nama={me?.nama ?? "Pengguna"} /></div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {sidebarOpen && <div onClick={() => setSidebarOpen(false)} aria-hidden="true" className="no-print fixed inset-0 z-40 bg-black/40 lg:hidden" />}
        <aside
          className={`no-print fixed bottom-0 left-0 top-14 z-50 flex w-64 flex-col overflow-y-auto border-r border-[var(--border)] bg-[var(--bg)] p-3 transition-[width,transform] duration-150 ease-out ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:sticky lg:top-14 lg:z-10 lg:h-[calc(100vh-3.5rem)] lg:translate-x-0 ${sidebarCollapsed ? "lg:w-20" : "lg:w-64"}`}
          aria-label="Navigasi profil"
        >
          <div className={`mb-4 flex items-center gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}>
            <Avatar src={me?.fotoProfil} nama={me?.nama ?? "Pengguna"} />
            <div className={sidebarCollapsed ? "lg:hidden" : "min-w-0"}>
              <p className="truncate text-sm font-semibold">{me?.nama ?? "Memuat akun..."}</p>
              <p className="text-xs text-[var(--muted)]">{me ? roleLabel[me.role] : dashboardLabel}</p>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            {(me?.role === "ADMIN" || me?.role === "SUPER_ADMIN") &&
              (me.role === "SUPER_ADMIN" ? SUPER_ADMIN_TABS : ADMIN_TABS).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  title={tab.label}
                  onClick={() => { navigateAdminTab(tab.key); setSidebarOpen(false); }}
                  className={`flex h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--fg)] ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}
                >
                  <AdminIcon tab={tab.key} />
                  <span className={sidebarCollapsed ? "lg:hidden" : ""}>{tab.label}</span>
                </button>
              ))}

            {(me?.role === "KEPSEK" ? KEPSEK_TABS : me?.role === "KURIKULUM" ? KURIKULUM_TABS : []).map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                title={tab.label}
                onClick={() => setSidebarOpen(false)}
                className={`flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--fg)] ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""}`}
              >
                <KepsekIcon nav={tab.key} />
                <span className={sidebarCollapsed ? "lg:hidden" : ""}>{tab.label}</span>
              </Link>
            ))}

            {(me?.role === "GURU" || me?.role === "SISWA") &&
              ([
                ["DASHBOARD", "Dashboard", me.role === "GURU" ? "/guru" : "/siswa"],
                ["KELAS", "Kelas", me.role === "GURU" ? "/guru/kelas" : "/siswa/kelas"],
                ["ASESMEN", "Asesmen", me.role === "GURU" ? "/guru/asesmen" : "/siswa/asesmen"],
                ["TUGAS", "Tugas", me.role === "GURU" ? "/guru/tugas" : "/siswa/tugas"],
                ["MATERI", "Materi", me.role === "GURU" ? "/guru/materi" : "/siswa/materi"],
                ["PERFORMA", "Performa Akademik", me.role === "GURU" ? "/guru/performa-akademik" : "/siswa/performa-akademik"],
                ["PROFILE", "Profil Saya", `/profil/${me.id}`],
              ] as [GuruSiswaNav, string, string][]).map(([nav, label, href]) => (
                <Link
                  key={`${nav}-${label}`}
                  href={href}
                  title={label}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={nav === "PROFILE" && profil?.isSelf ? "page" : undefined}
                  className={`flex h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""} ${nav === "PROFILE" && profil?.isSelf ? "bg-[var(--brand)] text-[var(--on-brand)]" : "text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--fg)]"}`}
                >
                  <GuruSiswaIcon nav={nav} />
                  <span className={sidebarCollapsed ? "lg:hidden" : ""}>{label}</span>
                </Link>
              ))}

            {me && me.role !== "GURU" && me.role !== "SISWA" && me.role !== "SUPER_ADMIN" && (
              <Link
                href={`/profil/${me.id}`}
                title="Profil Saya"
                onClick={() => setSidebarOpen(false)}
                aria-current={profil?.isSelf ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors ${sidebarCollapsed ? "lg:justify-center lg:px-0" : ""} ${profil?.isSelf ? "bg-[var(--brand)] text-[var(--on-brand)]" : "text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--fg)]"}`}
              >
                <GuruSiswaIcon nav="PROFILE" />
                <span className={sidebarCollapsed ? "lg:hidden" : ""}>Profil Saya</span>
              </Link>
            )}
          </nav>
          <Btn size="md" onClick={handleLogout} variant="outline" title="Keluar" className={`mt-auto w-full ${sidebarCollapsed ? "lg:px-0" : ""}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M10 17l5-5-5-5M15 12H3M21 4v16" /></svg>
            <span className={sidebarCollapsed ? "lg:hidden" : ""}>Keluar</span>
          </Btn>
        </aside>

      <main className="profile-print-area min-w-0 flex-1 px-4 py-6 sm:px-6 lg:py-8">
        <div className="mx-auto w-full max-w-5xl space-y-6">
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Memuat...</p>
        ) : error || !profil ? (
          <div className="flex flex-col items-center gap-3 py-10">
            <p className="text-sm text-[var(--muted)]">{error || "Profil tidak ditemukan."}</p>
          </div>
        ) : (
          <>
            <header className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{dashboardLabel}</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                  {profil.isSelf ? "Profil Saya" : "Profil Pengguna"}
                </h1>
                <p className="mt-1 text-sm text-[var(--muted)]">Informasi akun dan identitas pengguna.</p>
              </div>
              <div className="flex gap-2">
                <Btn size="sm" variant="outline" onClick={() => window.print()}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                    <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <path d="M6 14h12v7H6z" />
                  </svg>
                  Cetak
                </Btn>
                {profil.isSelf && <Btn size="sm" onClick={() => setShowEdit(true)}>Edit Profil</Btn>}
              </div>
            </header>

            <div className="profile-card grid overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm md:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.8fr)]">
              <section className="profile-card-header flex flex-col justify-center gap-5 bg-[var(--brand)] p-6 text-white sm:p-8">
                <Badge tone="gray">{roleLabel[profil.role]}</Badge>
                <div className="flex items-center gap-4">
                  <Avatar src={profil.fotoProfil} nama={profil.nama} size={80} />
                  <div className="min-w-0">
                    <h2 className="break-words text-xl font-semibold">{profil.nama}</h2>
                    <p className="mt-1 text-sm text-white/75">{profil.isSelf ? "Akun Anda" : "Anggota Studify"}</p>
                  </div>
                </div>
                {profil.rombel && <p className="text-sm text-white/85">Kelas: {profil.rombel}</p>}
              </section>

              <div className="profile-card-details space-y-5 p-5 sm:p-8">
                <div>
                  <h2 className="text-base font-semibold text-[var(--fg)]">Ringkasan Akun</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">Data profil yang tersedia untuk akun ini.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ...(isSiswa ? [{ label: profil.isSelf ? "NIS" : "Status", value: profil.isSelf ? profil.nis ?? "-" : "Aktif" }] : []),
                    ...(isGuru ? [{ label: profil.isSelf ? "NIK" : "Status", value: profil.isSelf ? profil.nik ?? "-" : "Aktif" }] : []),
                    { label: "Role", value: roleLabel[profil.role] },
                    ...(isSiswa ? [{ label: "Jurusan", value: profil.jurusan ?? "-" }] : []),
                    ...(isGuru ? [{ label: "Mata Pelajaran", value: profil.mapel.length > 0 ? profil.mapel.join(", ") : "-" }] : []),
                    ...(profil.rombel ? [{ label: "Kelas / Rombel", value: profil.rombel }] : []),
                    { label: "Jenis Kelamin", value: profil.jenisKelamin ?? "-" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-md border border-[var(--border)] bg-[var(--tint)] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">{item.label}</p>
                      <p className="mt-1 break-words text-sm font-medium text-[var(--fg)]">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">Deskripsi</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--fg)]">{profil.deskripsi || "Belum ada deskripsi."}</p>
                </div>
              </div>
            </div>

            <div className="print-only-card">
              <div className="print-card-identity">
                <span className="print-card-label">STUDIFY · PROFIL {roleLabel[profil.role].toUpperCase()}</span>
                <div className="print-card-photo">
                  {profil.fotoProfil ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profil.fotoProfil} alt={profil.nama} />
                  ) : (
                    <span>{profil.nama.charAt(0)}</span>
                  )}
                </div>
              </div>
              <div className="print-card-information">
                <div className="print-card-heading">
                  <p className="print-card-eyebrow">KARTU PROFIL</p>
                  <p className="print-card-title">{profil.nama}</p>
                </div>
                <div className="print-card-fields">
                  <div>
                    <span>{isSiswa ? "NIS" : "NIK"}</span>
                    <strong>{isSiswa ? profil.nis ?? "-" : profil.nik ?? "-"}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong>{roleLabel[profil.role]}</strong>
                  </div>
                  <div>
                    <span>{isSiswa ? "Jurusan" : "Mata Pelajaran"}</span>
                    <strong>{isSiswa ? profil.jurusan ?? "-" : profil.mapel.join(", ") || "-"}</strong>
                  </div>
                  <div>
                    <span>Jenis Kelamin</span>
                    <strong>{profil.jenisKelamin ?? "-"}</strong>
                  </div>
                </div>
                <div className="print-card-description">
                  <span>Deskripsi</span>
                  <strong>{profil.deskripsi || "-"}</strong>
                </div>
              </div>
            </div>
          </>
        )}
        </div>
      </main>
      </div>

      {profil?.isSelf && (
        <ModalEditProfil
          open={showEdit}
          onClose={() => setShowEdit(false)}
          onSuccess={loadProfil}
          userId={profil.id}
          initialNama={profil.nama}
          initialFoto={profil.fotoProfil}
          initialDeskripsi={profil.deskripsi}
        />
      )}

      <footer className="no-print mt-auto border-t border-[var(--border)] bg-[var(--bg)] py-8 text-center text-[var(--muted)]">
        <p className="text-lg font-bold">Studify</p>
        <p className="mt-6 border-t border-[var(--border)] pt-5 text-xs">
          © 2026 Studify. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
