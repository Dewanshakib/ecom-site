import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";

const SEED_USER = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Ava Chen",
  email: "ava.chen@demo-shoes.local",
};

async function main() {
  await prisma.user.deleteMany({
    where: {
      id: {
        not: SEED_USER.id,
      },
    },
  });

  await prisma.user.upsert({
    where: { id: SEED_USER.id },
    update: {
      name: SEED_USER.name,
      email: SEED_USER.email,
    },
    create: SEED_USER,
  });

  const count = await prisma.user.count();
  console.log(
    `Seeded user (${SEED_USER.name}, ${SEED_USER.id}). Total users in DB: ${count}`
  );
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
