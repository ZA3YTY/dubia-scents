import { boolean, index, integer, jsonb, numeric, pgTable, primaryKey, serial, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export type Pyramid = { top: string[]; heart: string[]; base: string[] };

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  nameEn: varchar("name_en", { length: 200 }).notNull(),
  description: text("description").notNull(),
  brand: varchar("brand", { length: 120 }).notNull().default("DUBAI SCENTS"),
  brandHandle: varchar("brand_handle", { length: 120 }).notNull().default("other-brands"),
  category: varchar("category", { length: 60 }).notNull(),
  gender: varchar("gender", { length: 30 }).notNull().default("unisex"),
  price: integer("price").notNull(),
  compareAt: integer("compare_at"),
  image: text("image").notNull(),
  secondaryImage: text("secondary_image"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  notes: jsonb("notes").$type<string[]>().notNull().default([]),
  pyramid: jsonb("pyramid").$type<Pyramid>().notNull().default({ top: [], heart: [], base: [] }),
  collections: jsonb("collections").$type<string[]>().notNull().default([]),
  size: varchar("size", { length: 40 }).notNull().default("100 مل"),
  stock: integer("stock").notNull().default(20),
  rating: numeric("rating", { precision: 2, scale: 1 }).notNull().default("4.8"),
  reviews: integer("reviews").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  bestseller: boolean("bestseller").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  isDeal: boolean("is_deal").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("products_brand_handle_idx").on(table.brandHandle)]);

export const collections = pgTable("collections", {
  handle: varchar("handle", { length: 160 }).primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull().default(""),
  image: text("image"),
  isBrand: boolean("is_brand").notNull().default(false),
  position: integer("position").notNull().default(0),
});

export const collectionProducts = pgTable("collection_products", {
  collectionHandle: varchar("collection_handle", { length: 160 }).notNull().references(() => collections.handle, { onDelete: "cascade" }),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
}, (table) => [primaryKey({ columns: [table.collectionHandle, table.productId] }), index("collection_products_position_idx").on(table.collectionHandle, table.position)]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerName: varchar("customer_name", { length: 160 }).notNull(),
  email: varchar("email", { length: 200 }).notNull(),
  phone: varchar("phone", { length: 40 }).notNull(),
  address: text("address").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  notes: text("notes"),
  subtotal: integer("subtotal").notNull(),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull(),
  status: varchar("status", { length: 40 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: varchar("product_name", { length: 200 }).notNull(),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull(),
  size: varchar("size", { length: 40 }).notNull(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type Collection = typeof collections.$inferSelect;
