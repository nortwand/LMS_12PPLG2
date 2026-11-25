import { createVerifiedLocalClient } from "./local-db";

async function main() {
  const identifier = process.env.LOGIN_IDENTIFIER?.trim();
  const db = await createVerifiedLocalClient();
  try {
    if (!identifier) {
      const accounts = await db.user.findMany({
        where: { role: "SUPER_ADMIN" },
        select: { email: true, passwordSementara: true },
      });
      if (accounts.length !== 1) {
        throw new Error(`Ditemukan ${accounts.length} akun Super Admin lokal; perlu tepat satu akun untuk menampilkan emailnya.`);
      }
      console.log(
        `Email akun Super Admin lokal: ${accounts[0].email}; password ${accounts[0].passwordSementara ? "masih sementara" : "sudah tetap"}.`,
      );
      return;
    }

    const user = await db.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { nis: identifier },
          { nik: identifier },
        ],
      },
      select: { role: true, passwordSementara: true },
    });

    if (!user) {
      console.log("Tidak ada akun lokal yang cocok dengan identitas tersebut.");
      return;
    }

    console.log(
      `Akun lokal ditemukan; role=${user.role}; password ${user.passwordSementara ? "masih sementara" : "sudah tetap"}.`,
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Pemeriksaan login lokal gagal.");
  process.exitCode = 1;
});
