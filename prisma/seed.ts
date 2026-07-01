import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_ADMIN_EMAIL = "admin@iiml.ac.in";
const DEFAULT_ADMIN_PASSWORD = "ChangeMe123!";

async function main() {
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);

  await prisma.staffUser.upsert({
    where: { email: DEFAULT_ADMIN_EMAIL },
    update: {},
    create: {
      email: DEFAULT_ADMIN_EMAIL,
      name: "Security Office Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.gate.upsert({
    where: { name: "Main Gate" },
    update: {},
    create: { name: "Main Gate", location: "Front campus entrance" },
  });

  await prisma.gate.upsert({
    where: { name: "Gate 2 (Academic Block)" },
    update: {},
    create: { name: "Gate 2 (Academic Block)", location: "Academic block entrance" },
  });

  console.log("Seed complete.");
  console.log(`Admin login: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}`);
  console.log("Change this password after first login.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
