CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY, "email" TEXT NOT NULL, "name" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL, "role" TEXT NOT NULL DEFAULT 'SALES',
  "active" BOOLEAN NOT NULL DEFAULT true, "lastLoginAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "Customer" (
  "id" TEXT NOT NULL PRIMARY KEY, "customerNumber" TEXT NOT NULL,
  "type" TEXT NOT NULL DEFAULT 'INDIVIDUAL', "name" TEXT NOT NULL, "companyName" TEXT,
  "email" TEXT, "phone" TEXT, "whatsapp" TEXT,
  "preferredContact" TEXT NOT NULL DEFAULT 'WHATSAPP', "language" TEXT NOT NULL DEFAULT 'zh-CN',
  "notes" TEXT, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "Product" (
  "id" TEXT NOT NULL PRIMARY KEY, "sku" TEXT NOT NULL, "brand" TEXT NOT NULL,
  "model" TEXT NOT NULL, "displayName" TEXT NOT NULL, "referenceNumber" TEXT,
  "category" TEXT NOT NULL, "description" TEXT, "movement" TEXT, "caseMaterial" TEXT,
  "strapMaterial" TEXT, "diameterMm" REAL, "condition" TEXT NOT NULL DEFAULT 'NEW',
  "retailPriceCents" INTEGER NOT NULL, "costPriceCents" INTEGER,
  "currency" TEXT NOT NULL DEFAULT 'HKD', "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "featured" BOOLEAN NOT NULL DEFAULT false, "websiteVisible" BOOLEAN NOT NULL DEFAULT false,
  "coverImage" TEXT, "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "InventoryLocation" (
  "id" TEXT NOT NULL PRIMARY KEY, "code" TEXT NOT NULL, "name" TEXT NOT NULL,
  "type" TEXT NOT NULL DEFAULT 'STORE', "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "InventoryUnit" (
  "id" TEXT NOT NULL PRIMARY KEY, "productId" TEXT NOT NULL, "serialNumber" TEXT,
  "status" TEXT NOT NULL DEFAULT 'IN_STOCK', "condition" TEXT NOT NULL DEFAULT 'NEW',
  "locationId" TEXT NOT NULL, "acquisitionCostCents" INTEGER, "sellingPriceCents" INTEGER,
  "acquiredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "reservedUntil" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "InventoryUnit_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "InventoryUnit_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "InventoryLocation" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "StockMovement" (
  "id" TEXT NOT NULL PRIMARY KEY, "inventoryUnitId" TEXT NOT NULL, "type" TEXT NOT NULL,
  "fromLocationId" TEXT, "toLocationId" TEXT, "userId" TEXT NOT NULL,
  "referenceType" TEXT, "referenceId" TEXT, "note" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StockMovement_inventoryUnitId_fkey" FOREIGN KEY ("inventoryUnitId") REFERENCES "InventoryUnit" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "StockMovement_fromLocationId_fkey" FOREIGN KEY ("fromLocationId") REFERENCES "InventoryLocation" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "StockMovement_toLocationId_fkey" FOREIGN KEY ("toLocationId") REFERENCES "InventoryLocation" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "StockMovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "Quote" (
  "id" TEXT NOT NULL PRIMARY KEY, "quoteNumber" TEXT NOT NULL, "customerId" TEXT NOT NULL,
  "ownerUserId" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "currency" TEXT NOT NULL DEFAULT 'HKD', "subtotalCents" INTEGER NOT NULL,
  "discountCents" INTEGER NOT NULL DEFAULT 0, "totalCents" INTEGER NOT NULL,
  "validUntil" DATETIME, "notes" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Quote_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Quote_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "QuoteItem" (
  "id" TEXT NOT NULL PRIMARY KEY, "quoteId" TEXT NOT NULL, "productId" TEXT,
  "inventoryUnitId" TEXT, "description" TEXT NOT NULL, "quantity" INTEGER NOT NULL DEFAULT 1,
  "unitPriceCents" INTEGER NOT NULL, "discountCents" INTEGER NOT NULL DEFAULT 0,
  "lineTotalCents" INTEGER NOT NULL,
  CONSTRAINT "QuoteItem_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "QuoteItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "QuoteItem_inventoryUnitId_fkey" FOREIGN KEY ("inventoryUnitId") REFERENCES "InventoryUnit" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "Order" (
  "id" TEXT NOT NULL PRIMARY KEY, "orderNumber" TEXT NOT NULL, "customerId" TEXT NOT NULL,
  "ownerUserId" TEXT NOT NULL, "quoteId" TEXT, "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID',
  "fulfillmentStatus" TEXT NOT NULL DEFAULT 'UNFULFILLED', "currency" TEXT NOT NULL DEFAULT 'HKD',
  "subtotalCents" INTEGER NOT NULL, "discountCents" INTEGER NOT NULL DEFAULT 0,
  "totalCents" INTEGER NOT NULL, "depositCents" INTEGER NOT NULL DEFAULT 0,
  "balanceCents" INTEGER NOT NULL, "notes" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Order_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "Order_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "OrderItem" (
  "id" TEXT NOT NULL PRIMARY KEY, "orderId" TEXT NOT NULL, "productId" TEXT,
  "inventoryUnitId" TEXT, "description" TEXT NOT NULL, "quantity" INTEGER NOT NULL DEFAULT 1,
  "unitPriceCents" INTEGER NOT NULL, "discountCents" INTEGER NOT NULL DEFAULT 0,
  "lineTotalCents" INTEGER NOT NULL,
  CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "OrderItem_inventoryUnitId_fkey" FOREIGN KEY ("inventoryUnitId") REFERENCES "InventoryUnit" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "Page" (
  "id" TEXT NOT NULL PRIMARY KEY, "slug" TEXT NOT NULL, "title" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT', "seoTitle" TEXT, "seoDescription" TEXT,
  "updatedById" TEXT NOT NULL, "publishedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" DATETIME NOT NULL,
  CONSTRAINT "Page_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "PageSection" (
  "id" TEXT NOT NULL PRIMARY KEY, "pageId" TEXT NOT NULL, "type" TEXT NOT NULL,
  "heading" TEXT, "body" TEXT, "imageUrl" TEXT, "ctaLabel" TEXT, "ctaUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0, "settings" JSONB,
  CONSTRAINT "PageSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT, "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL, "entityId" TEXT, "metadata" JSONB,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Customer_customerNumber_key" ON "Customer"("customerNumber");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE UNIQUE INDEX "InventoryLocation_code_key" ON "InventoryLocation"("code");
CREATE UNIQUE INDEX "InventoryUnit_serialNumber_key" ON "InventoryUnit"("serialNumber");
CREATE UNIQUE INDEX "Quote_quoteNumber_key" ON "Quote"("quoteNumber");
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");
CREATE UNIQUE INDEX "Page_slug_key" ON "Page"("slug");
