import {
  pgTable,
  text,
  timestamp,
  boolean,
  pgEnum,
  integer,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core";

// --- ENUMS ---

export const userRoleEnum = pgEnum("user_role", ["admin", "customer"]);

export const genderEnum = pgEnum("gender", ["male", "female", "unisex"]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "processing",
  "approved",
  "declined",
  "cancelled",
  "refunded",
  "partially_refunded",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "pix",
  "credit_card",
  "debit_card",
  "boleto",
]);

// --- TABELAS DE AUTENTICAÇÃO E USUÁRIO ---

export const user = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified")
    .$defaultFn(() => false)
    .notNull(),
  image: text("image"),
  role: userRoleEnum("role").notNull().default("customer"),
  createdAt: timestamp("created_at")
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: timestamp("updated_at")
    .$defaultFn(() => new Date())
    .notNull(),
});

export const session = pgTable("session", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// --- TABELAS DE CATÁLOGO ---

export const categories = pgTable("categories", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Produtos (informações gerais/conceituais)
export const products = pgTable("products", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(), // Ex: "Calça Jeans Reta"
  slug: text("slug").notNull().unique(), // Ex: "calca-jeans-reta"
  description: text("description"),
  images: jsonb("images"), // Array de URLs de imagens [url1, url2]
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Atributos (Define o *tipo* de variação)
export const attributes = pgTable("attributes", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull().unique(), // Ex: "Tamanho", "Cor", "Gênero"
  slug: text("slug").notNull().unique(), // Ex: "tamanho", "cor", "genero"
});

// Valores dos Atributos (Define as *opções* de variação)
export const attributeValues = pgTable("attribute_values", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  value: text("value").notNull(), // Ex: "M", "Azul", "Feminino"
  slug: text("slug").notNull(), // Ex: "m", "azul", "feminino"
  attributeId: text("attribute_id") // Ligado ao Atributo "pai" (ex: "Tamanho")
    .notNull()
    .references(() => attributes.id, { onDelete: "cascade" }),
});

// Variantes (SKUs - O item físico e comprável)
export const variants = pgTable("variants", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  productId: text("product_id") // Ligado ao Produto "pai"
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  sku: text("sku").notNull().unique(),
  priceInCents: integer("price_in_cents").notNull(),
  stock: integer("stock").notNull().default(0),
  image: text("image"), // Imagem específica desta variante (opcional)
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Tabela Pivô (Junta Variantes e seus Valores)
export const variantValues = pgTable(
  "variant_values",
  {
    variantId: text("variant_id")
      .notNull()
      .references(() => variants.id, { onDelete: "cascade" }),
    attributeValueId: text("attribute_value_id")
      .notNull()
      .references(() => attributeValues.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.variantId, table.attributeValueId] }),
  ]
);

// --- ENDEREÇOS ---
// (Sua tabela, está ótima)

export const addresses = pgTable("addresses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  recipientName: text("recipient_name").notNull(),
  street: text("street").notNull(),
  number: text("number").notNull(),
  complement: text("complement"),
  neighborhood: text("neighborhood").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// --- PEDIDOS E TRANSAÇÕES ---
// (Suas tabelas, estão ótimas)

export const orders = pgTable("orders", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderNumber: text("order_number").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  status: orderStatusEnum("status").notNull().default("pending"),
  subtotal: integer("subtotal").notNull(), // valor em centavos
  shippingCost: integer("shipping_cost").notNull(), // valor em centavos
  totalAmount: integer("total_amount").notNull(), // valor em centavos
  shippingAddressId: text("shipping_address_id").references(() => addresses.id),
  shippingMethod: text("shipping_method"),
  trackingCode: text("tracking_code"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Itens do Pedido (Refatorado para usar `variantId`)
export const orderItems = pgTable("order_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),

  // Chave da mudança: aponta para a variante (SKU) específica
  variantId: text("variant_id")
    .notNull()
    .references(() => variants.id, { onDelete: "restrict" }),

  // Snapshots (perfeitos para manter o histórico do pedido)
  productName: text("product_name").notNull(),
  variantDetails: jsonb("variant_details").notNull(), // Ex: {tamanho: "M", cor: "Azul"}
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(), // valor em centavos
  totalPrice: integer("total_price").notNull(), // valor em centavos
});

// Transações
export const transactions = pgTable("transactions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  status: paymentStatusEnum("status").notNull().default("pending"),
  amount: integer("amount").notNull(), // valor em centavos
  gatewayId: text("gateway_id"),
  gatewayResponse: jsonb("gateway_response"),
  gatewayFee: integer("gateway_fee"),
  pixQrCode: text("pix_qr_code"),
  pixQrCodeBase64: text("pix_qr_code_base64"),
  pixExpiresAt: timestamp("pix_expires_at", { withTimezone: true }),
  boletoUrl: text("boleto_url"),
  boletoBarcode: text("boleto_barcode"),
  boletoExpiresAt: timestamp("boleto_expires_at", { withTimezone: true }),
  cardLast4: text("card_last4"),
  cardBrand: text("card_brand"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  canceledAt: timestamp("canceled_at", { withTimezone: true }),
  refundedAt: timestamp("refunded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Reembolsos
export const refunds = pgTable("refunds", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  transactionId: text("transaction_id")
    .notNull()
    .references(() => transactions.id, { onDelete: "cascade" }),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // valor em centavos
  reason: text("reason"),
  status: paymentStatusEnum("status").notNull().default("pending"),
  gatewayRefundId: text("gateway_refund_id"),
  gatewayResponse: jsonb("gateway_response"),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// --- OUTROS ---

// Avaliações de Produtos (Refatorado para `productId`)
export const reviews = pgTable("reviews", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  // A avaliação é sobre o produto "conceitual"
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  // Opcional: linkar ao item de pedido para verificar a compra
  orderItemId: text("order_item_id").references(() => orderItems.id, {
    onDelete: "set null",
  }),
  rating: integer("rating").notNull(), // 1-5
  title: text("title"),
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
