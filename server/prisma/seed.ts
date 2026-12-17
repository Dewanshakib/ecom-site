import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";

const DEMO_USERS = [
  {
    name: "Ava Chen",
    email: "ava.chen@demo-shoes.local",
  },
  {
    name: "Marcus Reid",
    email: "marcus.reid@demo-shoes.local",
  },
  {
    name: "Priya Patel",
    email: "priya.patel@demo-shoes.local",
  },
];

async function main() {
  for (const user of DEMO_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
  }

  const count = await prisma.user.count();
  console.log(`Seeded demo users. Total users in DB: ${count}`);
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
