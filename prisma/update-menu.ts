import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const BREAKFAST_ADD = [
  { nameTa: "மசால தோசை",      nameEn: "Masala Dosai",      price: 30, category: "VEG" },
  { nameTa: "வெங்காய தோசை",   nameEn: "Onion Dosai",       price: 30, category: "VEG" },
  { nameTa: "நைஸ் தோசை",      nameEn: "Nice Dosai",        price: 35, category: "VEG" },
  { nameTa: "ரோஸ்ட்",          nameEn: "Roast",             price: 30, category: "VEG" },
  { nameTa: "பூரி",             nameEn: "Poori",             price: 25, category: "VEG" },
  { nameTa: "உத்தப்பம்",       nameEn: "Uthappam",          price: 35, category: "VEG" },
  { nameTa: "வெங்காய உத்தப்பம்", nameEn: "Onion Uthappam", price: 40, category: "VEG" },
  { nameTa: "பொடி தோசை",      nameEn: "Podi Dosai",        price: 30, category: "VEG" },
  { nameTa: "பொடி உத்தப்பம்", nameEn: "Podi Uthappam",     price: 40, category: "VEG" },
];

const LUNCH_REPLACE = [
  { nameTa: "தட்டு சாப்பாடு",    nameEn: "Full Meals",         price: 80, category: "VEG" },
  { nameTa: "பார்சல் சாப்பாடு",  nameEn: "Full Meals Parcel",  price: 80, category: "VEG" },
  { nameTa: "வரைட்டி ரைஸ்",      nameEn: "Variety Rice",       price: 60, category: "VEG" },
];

const DINNER_REPLACE = [
  { nameTa: "பரோட்டா",                nameEn: "Parotta",           price: 20, category: "VEG" },
  { nameTa: "முட்டை கொத்து பரோட்டா", nameEn: "Egg Kothu Parotta", price: 70, category: "EGG" },
  { nameTa: "வெஜ் கொத்து பரோட்டா",  nameEn: "Veg Kothu Parotta", price: 60, category: "VEG" },
  { nameTa: "சப்பாத்தி",             nameEn: "Chappathi",         price: 15, category: "VEG" },
  { nameTa: "இட்லி",                  nameEn: "Idly",              price: 15, category: "VEG" },
  // All morning dosa items repeated for dinner
  { nameTa: "தோசை",                  nameEn: "Dosai",             price: 20, category: "VEG" },
  { nameTa: "மசால தோசை",             nameEn: "Masala Dosai",      price: 30, category: "VEG" },
  { nameTa: "வெங்காய தோசை",          nameEn: "Onion Dosai",       price: 30, category: "VEG" },
  { nameTa: "நைஸ் தோசை",             nameEn: "Nice Dosai",        price: 35, category: "VEG" },
  { nameTa: "ரோஸ்ட்",                 nameEn: "Roast",             price: 30, category: "VEG" },
  { nameTa: "உத்தப்பம்",              nameEn: "Uthappam",          price: 35, category: "VEG" },
  { nameTa: "வெங்காய உத்தப்பம்",     nameEn: "Onion Uthappam",    price: 40, category: "VEG" },
  { nameTa: "பொடி தோசை",             nameEn: "Podi Dosai",        price: 30, category: "VEG" },
  { nameTa: "பொடி உத்தப்பம்",        nameEn: "Podi Uthappam",     price: 40, category: "VEG" },
  { nameTa: "முட்டை தோசை",           nameEn: "Egg Dosai",         price: 40, category: "EGG" },
];

async function main() {
  console.log("🔄 Updating menu...\n");

  // ── 1. ADD new breakfast items ──────────────────────────────
  const maxB = await prisma.menuItem.aggregate({
    where: { session: "BREAKFAST" }, _max: { sortOrder: true },
  });
  let bOrder = (maxB._max.sortOrder ?? 0) + 1;

  for (const item of BREAKFAST_ADD) {
    // Skip if same English name already exists in breakfast
    const exists = await prisma.menuItem.findFirst({
      where: { session: "BREAKFAST", nameEn: item.nameEn },
    });
    if (!exists) {
      await prisma.menuItem.create({
        data: { ...item, session: "BREAKFAST", category: item.category as "VEG" | "EGG", sortOrder: bOrder++ },
      });
      console.log(`  ✅ Breakfast: Added "${item.nameEn}"`);
    } else {
      console.log(`  ⏭️  Breakfast: "${item.nameEn}" already exists, skipped`);
    }
  }

  // ── 2. REPLACE lunch menu ───────────────────────────────────
  // Deactivate all existing lunch items
  const deactivatedLunch = await prisma.menuItem.updateMany({
    where: { session: "LUNCH" },
    data: { isActive: false },
  });
  console.log(`\n  🔕 Deactivated ${deactivatedLunch.count} old lunch items`);

  // Add new lunch items
  for (let i = 0; i < LUNCH_REPLACE.length; i++) {
    const item = LUNCH_REPLACE[i];
    await prisma.menuItem.create({
      data: { ...item, session: "LUNCH", category: item.category as "VEG" | "EGG", sortOrder: i + 1 },
    });
    console.log(`  ✅ Lunch: Added "${item.nameEn}"`);
  }

  // ── 3. REPLACE dinner menu ──────────────────────────────────
  const deactivatedDinner = await prisma.menuItem.updateMany({
    where: { session: "DINNER" },
    data: { isActive: false },
  });
  console.log(`\n  🔕 Deactivated ${deactivatedDinner.count} old dinner items`);

  for (let i = 0; i < DINNER_REPLACE.length; i++) {
    const item = DINNER_REPLACE[i];
    await prisma.menuItem.create({
      data: { ...item, session: "DINNER", category: item.category as "VEG" | "EGG", sortOrder: i + 1 },
    });
    console.log(`  ✅ Dinner: Added "${item.nameEn}"`);
  }

  console.log("\n✅ Menu update complete!");
  console.log(`   Breakfast: ${BREAKFAST_ADD.length} new items added`);
  console.log(`   Lunch:     ${LUNCH_REPLACE.length} items (old ones deactivated)`);
  console.log(`   Dinner:    ${DINNER_REPLACE.length} items (old ones deactivated)`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
