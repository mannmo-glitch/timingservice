import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
import { config } from "./config.js";
import { prisma } from "./lib/prisma.js";
import {
  clearAuthCookie,
  createToken,
  requireAuth,
  requireRole,
  setAuthCookie,
  type AuthedRequest
} from "./lib/auth.js";
import { nextCustomerNumber, nextOrderNumber, nextQuoteNumber } from "./lib/numbers.js";
import { supabaseAdmin, supabaseAuth, supabaseConfigured } from "./lib/supabase.js";

const app = express();
const uploadsDirectory = process.env.VERCEL
  ? resolve("/tmp", "timing-service-uploads")
  : resolve(process.cwd(), "uploads");

if (!existsSync(uploadsDirectory)) {
  mkdirSync(uploadsDirectory, { recursive: true });
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new Error("只接受 JPG、PNG 或 WebP 图片"));
  }
});

const extensionByType: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

async function storeImage(file: Express.Multer.File, folder: "products" | "pages") {
  const filename = `${Date.now()}-${randomUUID()}${extensionByType[file.mimetype] || ""}`;
  if (supabaseConfigured && supabaseAdmin) {
    const path = `${folder}/${filename}`;
    const { error } = await supabaseAdmin.storage
      .from(config.supabaseStorageBucket)
      .upload(path, file.buffer, { contentType: file.mimetype, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`Supabase 图片上传失败：${error.message}`);
    return { url: supabaseAdmin.storage.from(config.supabaseStorageBucket).getPublicUrl(path).data.publicUrl, filename: path };
  }
  writeFileSync(resolve(uploadsDirectory, filename), file.buffer);
  return { url: `/uploads/${filename}`, filename };
}

app.use(cors({ origin: [config.adminOrigin, config.publicOrigin], credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(uploadsDirectory));

const asyncRoute = (handler: (req: any, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => Promise.resolve(handler(req, res)).catch(next);

const productInput = z.object({
  sku: z.string().min(2),
  brand: z.string().min(1),
  model: z.string().min(1),
  displayName: z.string().min(1),
  referenceNumber: z.string().optional().nullable(),
  category: z.string().min(1),
  websiteCategory: z.enum(["new", "classic", "sport"]).default("new"),
  description: z.string().optional().nullable(),
  movement: z.string().optional().nullable(),
  caseMaterial: z.string().optional().nullable(),
  strapMaterial: z.string().optional().nullable(),
  diameterMm: z.number().optional().nullable(),
  condition: z.string().default("NEW"),
  retailPriceCents: z.number().int().nonnegative(),
  costPriceCents: z.number().int().nonnegative().optional().nullable(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
  featured: z.boolean().default(false),
  websiteVisible: z.boolean().default(false),
  coverImage: z.string().optional().nullable()
});

const customerInput = z.object({
  type: z.enum(["INDIVIDUAL", "COMPANY"]).default("INDIVIDUAL"),
  name: z.string().min(1),
  companyName: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  phone: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  preferredContact: z.string().default("WHATSAPP"),
  language: z.string().default("zh-CN"),
  notes: z.string().optional().nullable()
});

const quoteInput = z.object({
  customerId: z.string(),
  status: z.enum(["DRAFT", "SENT", "ACCEPTED", "EXPIRED", "CANCELLED"]).optional(),
  validUntil: z.string().optional().nullable(),
  discountCents: z.number().int().nonnegative().default(0),
  notes: z.string().optional().nullable(),
  items: z.array(z.object({
    productId: z.string().optional().nullable(),
    inventoryUnitId: z.string().optional().nullable(),
    description: z.string(),
    quantity: z.number().int().positive().default(1),
    unitPriceCents: z.number().int().nonnegative(),
    discountCents: z.number().int().nonnegative().default(0)
  })).min(1)
});

function quoteTotals(input: z.infer<typeof quoteInput>) {
  const items = input.items.map((item) => ({
    ...item,
    lineTotalCents: item.quantity * item.unitPriceCents - item.discountCents
  }));
  const subtotalCents = items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
  const totalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0) - input.discountCents;
  return { items, subtotalCents, totalCents };
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Timing Service Admin API",
    database: config.databaseMode,
    storage: supabaseConfigured ? "supabase" : "local"
  });
});

app.post(
  "/api/uploads/product",
  requireAuth,
  requireRole("ADMIN"),
  imageUpload.single("image"),
  asyncRoute(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "请选择产品图片" });
    }
    return res.status(201).json(await storeImage(req.file, "products"));
  })
);

app.post(
  "/api/uploads/page",
  requireAuth,
  requireRole("ADMIN"),
  imageUpload.single("image"),
  asyncRoute(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "请选择网站图片" });
    return res.status(201).json(await storeImage(req.file, "pages"));
  })
);

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const input = z.object({ email: z.string().email(), password: z.string().min(6) }).parse(req.body);
  const email = input.email.toLowerCase();
  let user = await prisma.user.findUnique({ where: { email } });
  if (supabaseConfigured && supabaseAuth) {
    const { data, error } = await supabaseAuth.auth.signInWithPassword({ email, password: input.password });
    if (error || !data.user || !user || !user.active || user.deletedAt) {
      return res.status(401).json({ error: "电邮或密码不正确" });
    }
    if (user.authUserId && user.authUserId !== data.user.id) {
      return res.status(401).json({ error: "账号认证资料不一致，请联系管理员" });
    }
    if (!user.authUserId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { authUserId: data.user.id } });
    }
  } else if (!user || !user.active || user.deletedAt || !(await bcrypt.compare(input.password, user.passwordHash))) {
    return res.status(401).json({ error: "电邮或密码不正确" });
  }
  if (!user) return res.status(401).json({ error: "电邮或密码不正确" });
  const token = createToken({ sub: user.id, role: user.role, email: user.email });
  setAuthCookie(res, token);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}));

app.post("/api/auth/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, asyncRoute(async (req: AuthedRequest, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  res.json({ user: user && { id: user.id, name: user.name, email: user.email, role: user.role } });
}));

app.get("/api/dashboard", requireAuth, asyncRoute(async (_req, res) => {
  const [products, customers, stock, quotes, orders, lowStockProducts, recentOrders] = await Promise.all([
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.customer.count({ where: { deletedAt: null } }),
    prisma.inventoryUnit.count({ where: { status: "IN_STOCK" } }),
    prisma.quote.count({ where: { deletedAt: null, status: { in: ["DRAFT", "SENT"] } } }),
    prisma.order.count({ where: { deletedAt: null, status: { in: ["DRAFT", "CONFIRMED"] } } }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { inventoryUnits: { where: { status: "IN_STOCK" } } },
      take: 8
    }),
    prisma.order.findMany({ where: { deletedAt: null }, include: { customer: true }, orderBy: { createdAt: "desc" }, take: 5 })
  ]);
  res.json({
    metrics: { products, customers, stock, quotes, orders },
    lowStock: lowStockProducts.filter((product) => product.inventoryUnits.length <= 1).map((product) => ({
      id: product.id, sku: product.sku, name: product.displayName, count: product.inventoryUnits.length
    })),
    recentOrders
  });
}));

app.get("/api/products", requireAuth, asyncRoute(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : "";
  const products = await prisma.product.findMany({
    where: {
      status: { not: "ARCHIVED" },
      ...(search ? {
        OR: [
          { sku: { contains: search } },
          { brand: { contains: search } },
          { displayName: { contains: search } },
          { referenceNumber: { contains: search } }
        ]
      } : {})
    },
    include: { inventoryUnits: true },
    orderBy: { updatedAt: "desc" }
  });
  res.json({ products });
}));

app.post("/api/products", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const product = await prisma.product.create({ data: productInput.parse(req.body) });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "CREATE", entityType: "Product", entityId: product.id } });
  res.status(201).json({ product });
}));

app.patch("/api/products/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const product = await prisma.product.update({ where: { id: String(req.params.id) }, data: productInput.partial().parse(req.body) });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "UPDATE", entityType: "Product", entityId: product.id } });
  res.json({ product });
}));

app.delete("/api/products/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const product = await prisma.product.update({
    where: { id: String(req.params.id) },
    data: { status: "ARCHIVED", websiteVisible: false, featured: false }
  });
  await prisma.auditLog.create({
    data: {
      userId: req.user!.sub,
      action: "ARCHIVE",
      entityType: "Product",
      entityId: product.id,
      metadata: { sku: product.sku, displayName: product.displayName }
    }
  });
  res.json({ ok: true, product });
}));

app.get("/api/customers", requireAuth, asyncRoute(async (_req, res) => {
  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
    include: {
      _count: {
        select: {
          quotes: { where: { deletedAt: null } },
          orders: { where: { deletedAt: null } }
        }
      }
    },
    orderBy: { updatedAt: "desc" }
  });
  res.json({ customers });
}));

app.post("/api/customers", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const customer = await prisma.customer.create({
    data: { ...customerInput.parse(req.body), customerNumber: await nextCustomerNumber() }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "CREATE", entityType: "Customer", entityId: customer.id } });
  res.status(201).json({ customer });
}));

app.patch("/api/customers/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const customer = await prisma.customer.update({
    where: { id: String(req.params.id) },
    data: customerInput.partial().parse(req.body)
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "UPDATE", entityType: "Customer", entityId: customer.id } });
  res.json({ customer });
}));

app.delete("/api/customers/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const customer = await prisma.customer.update({
    where: { id: String(req.params.id) },
    data: { deletedAt: new Date() }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "DELETE", entityType: "Customer", entityId: customer.id, metadata: { customerNumber: customer.customerNumber, name: customer.name } } });
  res.json({ ok: true });
}));

app.get("/api/users", requireAuth, asyncRoute(async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true, createdAt: true },
    orderBy: { createdAt: "asc" }
  });
  res.json({ users });
}));

app.post("/api/users", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(["ADMIN", "VIEWER"])
  }).parse(req.body);
  const email = input.email.toLowerCase();
  let authUserId: string | undefined;
  if (supabaseConfigured && supabaseAdmin) {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: { name: input.name }
    });
    if (error || !data.user) throw new Error(`Supabase 用户建立失败：${error?.message || "未知错误"}`);
    authUserId = data.user.id;
  }
  let user;
  try {
    user = await prisma.user.create({
      data: { authUserId, name: input.name, email, passwordHash: await bcrypt.hash(input.password, 12), role: input.role }
    });
  } catch (error) {
    if (authUserId && supabaseAdmin) await supabaseAdmin.auth.admin.deleteUser(authUserId);
    throw error;
  }
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "CREATE", entityType: "User", entityId: user.id } });
  res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active } });
}));

app.patch("/api/users/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    role: z.enum(["ADMIN", "VIEWER"]).optional(),
    active: z.boolean().optional()
  }).parse(req.body);
  if (String(req.params.id) === req.user!.sub && input.active === false) {
    return res.status(400).json({ error: "不能停用当前登录账号" });
  }
  if (String(req.params.id) === req.user!.sub && input.role && input.role !== "ADMIN") {
    return res.status(400).json({ error: "不能更改当前登录账号的管理员角色" });
  }
  const currentUser = await prisma.user.findUniqueOrThrow({ where: { id: String(req.params.id) } });
  if (currentUser.authUserId && supabaseAdmin && input.email) {
    const { error } = await supabaseAdmin.auth.admin.updateUserById(currentUser.authUserId, {
      email: input.email.toLowerCase(),
      email_confirm: true
    });
    if (error) throw new Error(`Supabase 用户更新失败：${error.message}`);
  }
  const user = await prisma.user.update({
    where: { id: String(req.params.id) },
    data: { ...input, email: input.email?.toLowerCase() }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "UPDATE", entityType: "User", entityId: user.id } });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active } });
}));

app.delete("/api/users/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const id = String(req.params.id);
  if (id === req.user!.sub) return res.status(400).json({ error: "不能删除当前登录账号" });
  const currentUser = await prisma.user.findUniqueOrThrow({ where: { id } });
  if (currentUser.authUserId && supabaseAdmin) {
    const { error } = await supabaseAdmin.auth.admin.updateUserById(currentUser.authUserId, { ban_duration: "876000h" });
    if (error) throw new Error(`Supabase 用户停用失败：${error.message}`);
  }
  const user = await prisma.user.update({ where: { id }, data: { active: false, deletedAt: new Date() } });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "DELETE", entityType: "User", entityId: user.id, metadata: { email: user.email, name: user.name } } });
  res.json({ ok: true });
}));

app.get("/api/inventory", requireAuth, asyncRoute(async (_req, res) => {
  const [units, locations] = await Promise.all([
    prisma.inventoryUnit.findMany({ include: { product: true, location: true }, orderBy: { updatedAt: "desc" } }),
    prisma.inventoryLocation.findMany({ where: { active: true }, orderBy: { name: "asc" } })
  ]);
  res.json({ units, locations });
}));

app.post("/api/inventory", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    productId: z.string(),
    serialNumber: z.string().optional().nullable(),
    locationId: z.string(),
    acquisitionCostCents: z.number().int().nonnegative().optional().nullable(),
    sellingPriceCents: z.number().int().nonnegative().optional().nullable()
  }).parse(req.body);
  const unit = await prisma.$transaction(async (tx) => {
    const created = await tx.inventoryUnit.create({ data: input });
    await tx.stockMovement.create({
      data: { inventoryUnitId: created.id, type: "RECEIVED", toLocationId: input.locationId, userId: req.user!.sub, note: "新增库存" }
    });
    return created;
  });
  res.status(201).json({ unit });
}));

app.patch("/api/inventory/:id/status", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    status: z.enum(["IN_STOCK", "RESERVED", "SOLD", "SERVICE", "TRANSFER"]),
    locationId: z.string().optional(),
    note: z.string().optional()
  }).parse(req.body);
  const current = await prisma.inventoryUnit.findUniqueOrThrow({ where: { id: String(req.params.id) } });
  const movementType = input.status === "RESERVED" ? "RESERVED" : input.status === "SOLD" ? "SOLD" : input.status === "SERVICE" ? "SERVICE_OUT" : "ADJUSTED";
  const unit = await prisma.$transaction(async (tx) => {
    const updated = await tx.inventoryUnit.update({
      where: { id: current.id },
      data: { status: input.status, locationId: input.locationId || current.locationId }
    });
    await tx.stockMovement.create({
      data: {
        inventoryUnitId: current.id,
        type: movementType,
        fromLocationId: current.locationId,
        toLocationId: input.locationId,
        userId: req.user!.sub,
        note: input.note
      }
    });
    return updated;
  });
  res.json({ unit });
}));

app.get("/api/quotes", requireAuth, asyncRoute(async (_req, res) => {
  const quotes = await prisma.quote.findMany({
    where: { deletedAt: null },
    include: { customer: true, owner: { select: { name: true } }, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" }
  });
  res.json({ quotes });
}));

app.post("/api/quotes", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = quoteInput.parse(req.body);
  const { items, subtotalCents, totalCents } = quoteTotals(input);
  if (totalCents < 0) return res.status(400).json({ error: "折扣不能高于报价金额" });
  const quote = await prisma.quote.create({
    data: {
      quoteNumber: await nextQuoteNumber(),
      customerId: input.customerId,
      ownerUserId: req.user!.sub,
      validUntil: input.validUntil ? new Date(input.validUntil) : null,
      discountCents: input.discountCents,
      subtotalCents,
      totalCents,
      notes: input.notes,
      items: { create: items }
    },
    include: { items: true, customer: true }
  });
  res.status(201).json({ quote });
}));

app.patch("/api/quotes/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = quoteInput.parse(req.body);
  const { items, subtotalCents, totalCents } = quoteTotals(input);
  if (totalCents < 0) return res.status(400).json({ error: "折扣不能高于报价金额" });
  const quote = await prisma.quote.update({
    where: { id: String(req.params.id) },
    data: {
      customerId: input.customerId,
      status: input.status,
      validUntil: input.validUntil ? new Date(input.validUntil) : null,
      discountCents: input.discountCents,
      subtotalCents,
      totalCents,
      notes: input.notes,
      items: { deleteMany: {}, create: items }
    },
    include: { items: true, customer: true }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "UPDATE", entityType: "Quote", entityId: quote.id } });
  res.json({ quote });
}));

app.delete("/api/quotes/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const quote = await prisma.quote.update({
    where: { id: String(req.params.id) },
    data: { deletedAt: new Date(), status: "CANCELLED" }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "DELETE", entityType: "Quote", entityId: quote.id, metadata: { quoteNumber: quote.quoteNumber } } });
  res.json({ ok: true });
}));

app.post("/api/quotes/:id/convert", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const quote = await prisma.quote.findFirstOrThrow({ where: { id: String(req.params.id), deletedAt: null }, include: { items: true } });
  const order = await prisma.order.create({
    data: {
      orderNumber: await nextOrderNumber(),
      customerId: quote.customerId,
      ownerUserId: req.user!.sub,
      quoteId: quote.id,
      subtotalCents: quote.subtotalCents,
      discountCents: quote.discountCents,
      totalCents: quote.totalCents,
      balanceCents: quote.totalCents,
      items: {
        create: quote.items.map((item) => ({
          productId: item.productId,
          inventoryUnitId: item.inventoryUnitId,
          description: item.description,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          discountCents: item.discountCents,
          lineTotalCents: item.lineTotalCents
        }))
      }
    },
    include: { items: true, customer: true }
  });
  await prisma.quote.update({ where: { id: quote.id }, data: { status: "ACCEPTED" } });
  res.status(201).json({ order });
}));

app.get("/api/orders", requireAuth, asyncRoute(async (_req, res) => {
  const orders = await prisma.order.findMany({
    where: { deletedAt: null },
    include: { customer: true, owner: { select: { name: true } }, items: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ orders });
}));

app.patch("/api/orders/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    customerId: z.string(),
    status: z.enum(["DRAFT", "CONFIRMED", "COMPLETED", "CANCELLED"]),
    paymentStatus: z.enum(["UNPAID", "PARTIAL", "PAID", "REFUNDED"]),
    fulfillmentStatus: z.enum(["UNFULFILLED", "RESERVED", "DELIVERED"]),
    depositCents: z.number().int().nonnegative(),
    notes: z.string().optional().nullable()
  }).parse(req.body);
  const current = await prisma.order.findUniqueOrThrow({ where: { id: String(req.params.id) } });
  if (input.depositCents > current.totalCents) return res.status(400).json({ error: "已收金额不能高于订单总额" });
  const order = await prisma.order.update({
    where: { id: current.id },
    data: { ...input, balanceCents: current.totalCents - input.depositCents }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "UPDATE", entityType: "Order", entityId: order.id } });
  res.json({ order });
}));

app.delete("/api/orders/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const order = await prisma.order.update({
    where: { id: String(req.params.id) },
    data: { deletedAt: new Date(), status: "CANCELLED" }
  });
  await prisma.auditLog.create({ data: { userId: req.user!.sub, action: "DELETE", entityType: "Order", entityId: order.id, metadata: { orderNumber: order.orderNumber } } });
  res.json({ ok: true });
}));

app.get("/api/pages", requireAuth, asyncRoute(async (_req, res) => {
  const pages = await prisma.page.findMany({ include: { sections: { orderBy: { sortOrder: "asc" } } }, orderBy: { updatedAt: "desc" } });
  res.json({ pages });
}));

app.patch("/api/pages/:id", requireAuth, requireRole("ADMIN"), asyncRoute(async (req: AuthedRequest, res) => {
  const input = z.object({
    title: z.string().min(1).optional(),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
    seoTitle: z.string().optional().nullable(),
    seoDescription: z.string().optional().nullable(),
    sections: z.array(z.object({
      type: z.string(),
      heading: z.string().optional().nullable(),
      body: z.string().optional().nullable(),
      imageUrl: z.string().optional().nullable(),
      ctaLabel: z.string().optional().nullable(),
      ctaUrl: z.string().optional().nullable(),
      sortOrder: z.number().int(),
      settings: z.any().optional().nullable()
    })).optional()
  }).parse(req.body);
  const { sections, ...pageData } = input;
  const page = await prisma.page.update({
    where: { id: String(req.params.id) },
    data: {
      ...pageData,
      updatedById: req.user!.sub,
      publishedAt: input.status === "PUBLISHED" ? new Date() : undefined,
      sections: sections ? { deleteMany: {}, create: sections } : undefined
    },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });
  res.json({ page });
}));

app.get("/api/public/pages/:slug", asyncRoute(async (req, res) => {
  const page = await prisma.page.findFirst({
    where: { slug: String(req.params.slug), status: "PUBLISHED" },
    include: { sections: { orderBy: { sortOrder: "asc" } } }
  });
  if (!page) return res.status(404).json({ error: "页面不存在" });
  res.json({ page });
}));

app.get("/api/public/products", asyncRoute(async (_req, res) => {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", websiteVisible: true },
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      sku: true,
      brand: true,
      model: true,
      displayName: true,
      referenceNumber: true,
      websiteCategory: true,
      description: true,
      movement: true,
      caseMaterial: true,
      strapMaterial: true,
      diameterMm: true,
      condition: true,
      featured: true,
      coverImage: true,
      updatedAt: true
    }
  });
  res.set("Cache-Control", "no-store");
  res.json({ products });
}));

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  if (error instanceof z.ZodError) {
    return res.status(400).json({ error: "输入资料不完整", details: error.issues });
  }
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: error.code === "LIMIT_FILE_SIZE" ? "图片不能超过 8 MB" : "图片上传失败" });
  }
  if (error instanceof Error && error.message.startsWith("只接受")) {
    return res.status(400).json({ error: error.message });
  }
  const message = error instanceof Error ? error.message : "服务器错误";
  res.status(500).json({ error: message });
});

export default app;

if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`Timing Service Admin API running at http://localhost:${config.port}`);
  });
}
