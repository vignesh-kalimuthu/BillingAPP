import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Admin user (PIN: 1234)
  const adminPin = await bcrypt.hash("1234", 12);
  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      name: "Admin",
      nameTa: "நிர்வாகி",
      username: "admin",
      pin: adminPin,
      role: "ADMIN",
    },
  });

  // Manager (PIN: 2345)
  const managerPin = await bcrypt.hash("2345", 12);
  await prisma.user.upsert({
    where: { username: "manager" },
    update: {},
    create: {
      name: "Selvam",
      nameTa: "செல்வம்",
      username: "manager",
      pin: managerPin,
      role: "MANAGER",
    },
  });

  // Cashier (PIN: 3456)
  const cashierPin = await bcrypt.hash("3456", 12);
  await prisma.user.upsert({
    where: { username: "kumaran" },
    update: {},
    create: {
      name: "Kumaran",
      nameTa: "குமரன்",
      username: "kumaran",
      pin: cashierPin,
      role: "CASHIER",
    },
  });

  // Default settings
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  // ── Breakfast ──────────────────────────────────────────────────
  const breakfastItems = [
    { nameTa: "இட்லி", nameEn: "Idli", price: 15, category: "VEG" },
    { nameTa: "தோசை", nameEn: "Dosai", price: 20, category: "VEG" },
    { nameTa: "பொங்கல்", nameEn: "Pongal", price: 25, category: "VEG" },
    { nameTa: "வடை", nameEn: "Vadai", price: 15, category: "VEG" },
    { nameTa: "உப்புமா", nameEn: "Upma", price: 20, category: "VEG" },
    { nameTa: "Egg தோசை", nameEn: "Egg Dosai", price: 35, category: "EGG" },
    { nameTa: "சட்னி", nameEn: "Chutney", price: 5, category: "VEG" },
    { nameTa: "சாம்பார்", nameEn: "Sambar", price: 10, category: "VEG" },
  ];

  for (let i = 0; i < breakfastItems.length; i++) {
    const d = breakfastItems[i];
    await prisma.menuItem.create({
      data: {
        nameTa: d.nameTa,
        nameEn: d.nameEn,
        price: d.price,
        session: "BREAKFAST",
        category: d.category as "VEG" | "EGG",
        sortOrder: i + 1,
      },
    });
  }

  // ── Lunch ──────────────────────────────────────────────────────
  const lunchItems = [
    { nameTa: "சாம்பார் சாதம்", nameEn: "Sambar Rice", price: 60, category: "VEG" },
    { nameTa: "தயிர் சாதம்", nameEn: "Curd Rice", price: 40, category: "VEG" },
    { nameTa: "சப்பாத்தி", nameEn: "Chapathi", price: 15, category: "VEG" },
    { nameTa: "பரோட்டா", nameEn: "Parota", price: 20, category: "VEG" },
    { nameTa: "வெஜ் ஃப்ரைட் ரைஸ்", nameEn: "Veg Fried Rice", price: 70, category: "VEG" },
    { nameTa: "Egg ஃப்ரைட் ரைஸ்", nameEn: "Egg Fried Rice", price: 80, category: "EGG" },
    { nameTa: "Egg கறி", nameEn: "Egg Curry", price: 40, category: "EGG" },
    { nameTa: "ரசம்", nameEn: "Rasam", price: 10, category: "VEG" },
    { nameTa: "பப்பட்", nameEn: "Papad", price: 5, category: "VEG" },
  ];

  for (let i = 0; i < lunchItems.length; i++) {
    const d = lunchItems[i];
    await prisma.menuItem.create({
      data: {
        nameTa: d.nameTa,
        nameEn: d.nameEn,
        price: d.price,
        session: "LUNCH",
        category: d.category as "VEG" | "EGG",
        sortOrder: i + 1,
      },
    });
  }

  // ── Dinner ─────────────────────────────────────────────────────
  const dinnerItems = [
    { nameTa: "இட்டியாப்பம்", nameEn: "Idiyappam", price: 20, category: "VEG" },
    { nameTa: "சப்பாத்தி", nameEn: "Chapathi", price: 15, category: "VEG" },
    { nameTa: "பரோட்டா", nameEn: "Parota", price: 20, category: "VEG" },
    { nameTa: "தோசை", nameEn: "Dosai", price: 20, category: "VEG" },
    { nameTa: "Egg ஆம்லெட்", nameEn: "Egg Omelette", price: 30, category: "EGG" },
    { nameTa: "Egg கறி", nameEn: "Egg Curry", price: 40, category: "EGG" },
    { nameTa: "கொத்து பரோட்டா", nameEn: "Kothu Parota", price: 60, category: "VEG" },
    { nameTa: "Egg கொத்து பரோட்டா", nameEn: "Egg Kothu Parota", price: 75, category: "EGG" },
  ];

  for (let i = 0; i < dinnerItems.length; i++) {
    const d = dinnerItems[i];
    await prisma.menuItem.create({
      data: {
        nameTa: d.nameTa,
        nameEn: d.nameEn,
        price: d.price,
        session: "DINNER",
        category: d.category as "VEG" | "EGG",
        sortOrder: i + 1,
      },
    });
  }

  console.log("✅ Database seeded successfully");
  console.log("   Admin  → username: admin,   PIN: 1234");
  console.log("   Manager→ username: manager, PIN: 2345");
  console.log("   Cashier→ username: kumaran, PIN: 3456");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
