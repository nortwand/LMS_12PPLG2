import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { requireRole, FULL_CRUD_ADMIN } from "@/lib/rbac";
import {
  getMapelUsageTotal,
  MAX_MAPEL_NAME_LENGTH,
  normalizeMapelName,
} from "@/lib/mapel";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    requireRole(await getSession(), FULL_CRUD_ADMIN);
    const { id } = await params;
    const body = await req.json();
    const nama = normalizeMapelName(body?.nama);
    if (!nama) {
      return NextResponse.json(
        { error: `Nama mapel wajib diisi dan maksimal ${MAX_MAPEL_NAME_LENGTH} karakter.` },
        { status: 400 }
      );
    }

    const existing = await db.mapel.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Mapel tidak ditemukan." }, { status: 404 });

    const updated = await db.mapel.update({ where: { id }, data: { nama } });
    return NextResponse.json({ message: "Mapel berhasil diperbarui.", data: updated });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Mapel dengan nama tersebut sudah ada." }, { status: 409 });
    }
    const status = err.name === "UnauthorizedError" ? 401 : err.name === "ForbiddenError" ? 403 : 500;
    return NextResponse.json({ error: err.message ?? "Terjadi kesalahan." }, { status });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    requireRole(await getSession(), FULL_CRUD_ADMIN);
    const { id } = await params;
    const result = await db.$transaction(async (tx) => {
      const mapel = await tx.mapel.findUnique({
        where: { id },
        select: {
          id: true,
          _count: { select: { kelasGuruMapel: true, asesmen: true, tugas: true } },
        },
      });
      if (!mapel) return { status: "not_found" as const };
      const usageTotal = getMapelUsageTotal(mapel._count);
      if (usageTotal > 0) return { status: "in_use" as const, usage: mapel._count };

      await tx.mapel.delete({ where: { id } });
      return { status: "deleted" as const };
    });

    if (result.status === "not_found") {
      return NextResponse.json({ error: "Mapel tidak ditemukan." }, { status: 404 });
    }
    if (result.status === "in_use") {
      return NextResponse.json(
        { error: "Mapel tidak dapat dihapus karena masih digunakan.", usage: result.usage },
        { status: 409 }
      );
    }
    return NextResponse.json({ message: "Mapel berhasil dihapus." });
  } catch (err: any) {
    if (err?.code === "P2003") {
      return NextResponse.json(
        { error: "Mapel tidak dapat dihapus karena sudah digunakan oleh data lain." },
        { status: 409 }
      );
    }
    const status = err.name === "UnauthorizedError" ? 401 : err.name === "ForbiddenError" ? 403 : 500;
    return NextResponse.json({ error: err.message ?? "Terjadi kesalahan." }, { status });
  }
}
