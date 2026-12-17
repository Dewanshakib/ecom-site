import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";

const SEED_USER = {
  name: "Ava Chen",
  email: "ava.chen@demo-shoes.local",
};

async function main() {
  await prisma.user.deleteMany({
    where: {
      email: {
        not: SEED_USER.email,
      },
    },
  });

  await prisma.user.upsert({
    where: { email: SEED_USER.email },
    update: { name: SEED_USER.name },
    create: SEED_USER,
  });

  const count = await prisma.user.count();
  console.log(`Seeded user (${SEED_USER.name}). Total users in DB: ${count}`);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
