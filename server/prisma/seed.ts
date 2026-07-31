import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!seedAdminPassword || seedAdminPassword.includes("replace")) {
    throw new Error("SEED_ADMIN_PASSWORD is required before seeding an administrator.");
  }
  const passwordHash = await bcrypt.hash(seedAdminPassword, 12);
  const admin = await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL || "admin@timingservice.hk" },
    update: { name: "系统管理员", role: "ADMIN", active: true, passwordHash },
    create: {
      email: process.env.SEED_ADMIN_EMAIL || "admin@timingservice.hk",
      name: "系统管理员",
      role: "ADMIN",
      passwordHash
    }
  });

  const salesHash = await bcrypt.hash("SalesDemo!2026", 12);
  await prisma.user.upsert({
    where: { email: "sales@timingservice.hk" },
    update: {},
    create: { email: "sales@timingservice.hk", name: "陈小姐", role: "VIEWER", passwordHash: salesHash }
  });

  const showroom = await prisma.inventoryLocation.upsert({
    where: { code: "TST-SHOWROOM" },
    update: {},
    create: { code: "TST-SHOWROOM", name: "尖沙咀陈列室", type: "STORE" }
  });

  const vault = await prisma.inventoryLocation.upsert({
    where: { code: "TST-VAULT" },
    update: {},
    create: { code: "TST-VAULT", name: "尖沙咀保险库", type: "VAULT" }
  });

  const productSeeds = [
    {
      sku: "TS-OBS-001", brand: "Rolex", model: "Cosmograph Daytona", displayName: "Obsidian Open Heart",
      referenceNumber: "116500LN", category: "运动腕表", websiteCategory: "new", movement: "自动机械", caseMaterial: "精钢",
      strapMaterial: "橡胶", diameterMm: 40, retailPriceCents: 23800000, costPriceCents: 19800000,
      featured: true, websiteVisible: true, coverImage: "/assets/watch-obsidian.jpg"
    },
    {
      sku: "TS-HER-002", brand: "Tudor", model: "Pelagos", displayName: "Heritage Chronograph",
      referenceNumber: "M25600TN", category: "潜水腕表", websiteCategory: "sport", movement: "自动机械", caseMaterial: "钛金属",
      strapMaterial: "钛金属", diameterMm: 42, retailPriceCents: 4580000, costPriceCents: 3620000,
      featured: true, websiteVisible: true, coverImage: "/assets/watch-black.jpg"
    },
    {
      sku: "TS-MET-003", brand: "Bricault", model: "Metropolitan", displayName: "Metropolitan Steel",
      referenceNumber: "BR-M39", category: "经典腕表", websiteCategory: "classic", movement: "自动机械", caseMaterial: "精钢",
      strapMaterial: "精钢", diameterMm: 39, retailPriceCents: 3280000, costPriceCents: 2400000,
      featured: true, websiteVisible: true, coverImage: "/assets/watch-minimal.jpg"
    },
    {
      sku: "TS-TST-004", brand: "Rolex", model: "Datejust", displayName: "Tsim Sha Tsui Classic",
      referenceNumber: "126334", category: "经典腕表", websiteCategory: "classic", movement: "自动机械", caseMaterial: "精钢及白金",
      strapMaterial: "精钢", diameterMm: 41, retailPriceCents: 12800000, costPriceCents: 10500000,
      featured: true, websiteVisible: true, coverImage: "/assets/watch-wrist.jpg"
    }
  ];

  const products = [];
  for (const product of productSeeds) {
    products.push(await prisma.product.upsert({
      where: { sku: product.sku },
      update: { websiteCategory: product.websiteCategory },
      create: { ...product, description: `${product.brand} ${product.model} 精选腕表，欢迎预约到店鉴赏。` }
    }));
  }

  const inventorySeeds = [
    { product: products[0], serial: "R8X01A", location: vault },
    { product: products[1], serial: "T2P882", location: showroom },
    { product: products[2], serial: "B39M15", location: showroom },
    { product: products[3], serial: "R9D126", location: vault }
  ];

  for (const item of inventorySeeds) {
    const existing = await prisma.inventoryUnit.findUnique({ where: { serialNumber: item.serial } });
    if (!existing) {
      const unit = await prisma.inventoryUnit.create({
        data: {
          productId: item.product.id,
          serialNumber: item.serial,
          locationId: item.location.id,
          acquisitionCostCents: item.product.costPriceCents,
          sellingPriceCents: item.product.retailPriceCents
        }
      });
      await prisma.stockMovement.create({
        data: { inventoryUnitId: unit.id, type: "RECEIVED", toLocationId: item.location.id, userId: admin.id, note: "初始库存" }
      });
    }
  }

  const customer = await prisma.customer.upsert({
    where: { customerNumber: "CUS-0001" },
    update: {},
    create: {
      customerNumber: "CUS-0001",
      name: "林先生",
      phone: "+852 9123 4567",
      whatsapp: "+852 9123 4567",
      email: "mr.lam@example.com",
      notes: "偏好 40–42 mm 运动腕表"
    }
  });

  await prisma.customer.upsert({
    where: { customerNumber: "CUS-0002" },
    update: {},
    create: {
      customerNumber: "CUS-0002",
      type: "COMPANY",
      name: "陈女士",
      companyName: "Harbour Capital Limited",
      email: "ms.chan@example.com",
      preferredContact: "EMAIL"
    }
  });

  const quote = await prisma.quote.upsert({
    where: { quoteNumber: "Q-2026-0001" },
    update: {},
    create: {
      quoteNumber: "Q-2026-0001",
      customerId: customer.id,
      ownerUserId: admin.id,
      status: "SENT",
      subtotalCents: products[0].retailPriceCents,
      totalCents: products[0].retailPriceCents,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      items: {
        create: {
          productId: products[0].id,
          description: `${products[0].brand} ${products[0].model}`,
          quantity: 1,
          unitPriceCents: products[0].retailPriceCents,
          lineTotalCents: products[0].retailPriceCents
        }
      }
    }
  });

  await prisma.page.upsert({
    where: { slug: "home" },
    update: {},
    create: {
      slug: "home",
      title: "网站首页",
      status: "PUBLISHED",
      seoTitle: "天时钟表珠宝 | 香港尖沙咀名表精选",
      seoDescription: "天时钟表珠宝提供高级腕表选购及私人鉴赏服务。",
      updatedById: admin.id,
      publishedAt: new Date(),
      sections: {
        create: [
          { type: "HERO", heading: "时间，值得被认真对待。", body: "尖沙咀高级腕表精选与私人鉴赏服务。", sortOrder: 0 },
          { type: "COLLECTION", heading: "本周腕表精选", body: "由日常佩戴到重要收藏，为你寻找合适的一枚。", sortOrder: 1 },
          { type: "VISIT", heading: "亲临尖沙咀，感受腕表细节。", body: "欢迎预约私人鉴赏。", sortOrder: 2 }
        ]
      }
    }
  });

  console.log(`Seeded admin ${admin.email}, quote ${quote.quoteNumber}, ${products.length} products.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
