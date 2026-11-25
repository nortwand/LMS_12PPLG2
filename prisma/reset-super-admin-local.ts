import bcrypt from "bcryptjs";
import { createVerifiedLocalClient } from "./local-db";

async function main() {
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!password || !/^(?=.*[A-Za-z])(?=.*\d).{12,}$/.test(password)) {
    throw new Error("SUPER_ADMIN_PASSWORD wajib diisi, minimal 12 karakter, dan mengandung huruf serta angka.");
  }

  const db = await createVerifiedLocalClient();
  try {
    const accounts = await db.user.findMany({
      where: { role: "SUPER_ADMIN" },
      select: { id: true },
    });
    if (accounts.length !== 1) {
      throw new Error(`Reset dibatalkan: ditemukan ${accounts.length} akun Super Admin lokal; perlu tepat satu akun.`);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.user.update({
      where: { id: accounts[0].id },
      data: { password: hashedPassword, passwordSementara: false },
    });
    console.log("Password satu akun Super Admin lokal berhasil direset. Password dan hash tidak ditampilkan.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Reset Super Admin lokal gagal.");
  process.exitCode = 1;
});
