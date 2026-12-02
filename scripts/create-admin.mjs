// Tworzy (lub awansuje) admina.
// Użycie:
//   node scripts/create-admin.mjs <email> <haslo> [imie]
// Przykład:
//   node scripts/create-admin.mjs admin@apollonparties.com "SilneHaslo123!" "Admin"

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [email, password, name] = process.argv.slice(2);

  if (!email || !password) {
    console.error(
      "❌ Użycie: node scripts/create-admin.mjs <email> <haslo> [imie]",
    );
    process.exit(1);
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      isVerified: true,
      isBlocked: false,
      password: hashed,
      ...(name ? { name } : {}),
    },
    create: {
      email,
      name: name || "Admin",
      password: hashed,
      role: "ADMIN",
      isVerified: true,
    },
  });

  console.log(
    `✅ Admin gotowy: ${user.email} (id: ${user.id}, rola: ${user.role})`,
  );
}

main()
  .catch((e) => {
    console.error("🔥 Błąd:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
