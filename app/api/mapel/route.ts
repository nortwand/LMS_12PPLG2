import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { requireRole, ADMIN_TIER, FULL_CRUD_ADMIN } from "@/lib/rbac";
import { MAX_MAPEL_NAME_LENGTH, normalizeMapelName } from "@/lib/mapel";

// GET /api/mapel -> daftar semua mapel
export async function GET() {
  try {
    const session = requireRole(await getSession(), [...ADMIN_TIER, "GURU"]);

    const mapelList = await db.mapel.findMany({
      select: {
        id: true,
        nama: true,
        ...(ADMIN_TIER.includes(session.role)
          ? {
              _count: { select: { kelasGuruMapel: true, asesmen: true, tugas: true } },
              kelasGuruMapel: {
                select: {
                  kelas: { select: { id: true, judul: true } },
                  guru: { select: { id: true, nama: true } },
                },
              },
            }
          : {}),
      },
      orderBy: { nama: "asc" },
    });
    return NextResponse.json({ data: mapelList });
  } catch (err: any) {
    const status = err.name === "UnauthorizedError" ? 401 : err.name === "ForbiddenError" ? 403 : 500;
    return NextResponse.json({ error: err.message ?? "Terjadi kesalahan." }, { status });
  }
}

// POST /api/mapel -> tambah mapel baru (kalau belum ada di list)
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    requireRole(session, FULL_CRUD_ADMIN);

    const body = await req.json();
    const nama = normalizeMapelName(body?.nama);
    if (!nama) {
      return NextResponse.json(
        { error: `Nama mapel wajib diisi dan maksimal ${MAX_MAPEL_NAME_LENGTH} karakter.` },
        { status: 400 }
      );
    }

    const exists = await db.mapel.findUnique({ where: { nama } });
    if (exists) return NextResponse.json({ error: "Mapel sudah ada." }, { status: 409 });

    const mapelBaru = await db.mapel.create({ data: { nama } });
    return NextResponse.json({ message: "Mapel berhasil ditambahkan.", data: mapelBaru }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Mapel dengan nama tersebut sudah ada." }, { status: 409 });
    }
    const status = err.name === "UnauthorizedError" ? 401 : err.name === "ForbiddenError" ? 403 : 500;
    return NextResponse.json({ error: err.message ?? "Terjadi kesalahan." }, { status });
  }
}