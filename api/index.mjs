var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import "dotenv/config";
import crypto3 from "node:crypto";
import fs2 from "node:fs";
import path3 from "node:path";
import express from "express";
import { and, desc, eq as eq2, inArray, or, sql as sql2 } from "drizzle-orm";

// src/db/index.ts
import path from "node:path";
import { sql } from "drizzle-orm";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/bootstrap.ts
var BOOTSTRAP_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "roles" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL UNIQUE,
    "description" text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "users" (
    "id" serial PRIMARY KEY NOT NULL,
    "uid" text UNIQUE,
    "email" text NOT NULL UNIQUE,
    "name" text NOT NULL,
    "phone" text,
    "password_hash" text,
    "role_id" integer REFERENCES "roles"("id"),
    "role_name" text DEFAULT 'customer' NOT NULL,
    "reset_token" text,
    "reset_expires_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "cuisines" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL UNIQUE,
    "slug" text NOT NULL UNIQUE,
    "region_group" text NOT NULL,
    "description" text NOT NULL,
    "image_url" text NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "sort_order" integer DEFAULT 0 NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "food_categories" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL UNIQUE,
    "slug" text NOT NULL UNIQUE,
    "description" text NOT NULL,
    "sort_order" integer DEFAULT 0 NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "food_items" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "slug" text NOT NULL UNIQUE,
    "description" text NOT NULL,
    "price" integer NOT NULL,
    "original_price" integer,
    "image_url" text NOT NULL,
    "cuisine_id" integer NOT NULL REFERENCES "cuisines"("id"),
    "category_id" integer NOT NULL REFERENCES "food_categories"("id"),
    "is_veg" boolean DEFAULT true NOT NULL,
    "spice_level" text DEFAULT 'Medium' NOT NULL,
    "ingredients" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "customizations" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "is_popular" boolean DEFAULT false NOT NULL,
    "is_recommended" boolean DEFAULT false NOT NULL,
    "is_special_offer" boolean DEFAULT false NOT NULL,
    "is_combo" boolean DEFAULT false NOT NULL,
    "is_available" boolean DEFAULT true NOT NULL,
    "rating" real DEFAULT 4.8 NOT NULL,
    "review_count" integer DEFAULT 24 NOT NULL,
    "prep_time_mins" integer DEFAULT 20 NOT NULL,
    "calories" integer DEFAULT 420 NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "cart_items" (
    "id" serial PRIMARY KEY NOT NULL,
    "user_id" integer REFERENCES "users"("id") ON DELETE cascade,
    "session_key" text NOT NULL,
    "food_item_id" integer NOT NULL REFERENCES "food_items"("id") ON DELETE cascade,
    "quantity" integer DEFAULT 1 NOT NULL,
    "selected_customization" jsonb DEFAULT '{}'::jsonb,
    "unit_price" integer NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "customer_addresses" (
    "id" serial PRIMARY KEY NOT NULL,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
    "label" text DEFAULT 'Home' NOT NULL,
    "recipient_name" text NOT NULL,
    "phone" text NOT NULL,
    "street" text NOT NULL,
    "city" text NOT NULL,
    "state" text NOT NULL,
    "postal_code" text NOT NULL,
    "is_default" boolean DEFAULT false NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "coupons" (
    "id" serial PRIMARY KEY NOT NULL,
    "code" text NOT NULL UNIQUE,
    "description" text NOT NULL,
    "discount_type" text NOT NULL,
    "discount_value" integer NOT NULL,
    "min_order_amount" integer DEFAULT 0 NOT NULL,
    "max_discount" integer,
    "is_active" boolean DEFAULT true NOT NULL,
    "expires_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "orders" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_number" text NOT NULL UNIQUE,
    "user_id" integer REFERENCES "users"("id"),
    "customer_name" text NOT NULL,
    "customer_email" text NOT NULL,
    "customer_phone" text NOT NULL,
    "delivery_address" jsonb NOT NULL,
    "status" text DEFAULT 'Pending' NOT NULL,
    "subtotal" integer NOT NULL,
    "discount_amount" integer DEFAULT 0 NOT NULL,
    "tax_amount" integer NOT NULL,
    "delivery_fee" integer NOT NULL,
    "total_amount" integer NOT NULL,
    "coupon_code" text,
    "payment_method" text NOT NULL,
    "payment_status" text DEFAULT 'pending' NOT NULL,
    "special_instructions" text,
    "estimated_delivery_mins" integer DEFAULT 35 NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "order_items" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_id" integer NOT NULL REFERENCES "orders"("id") ON DELETE cascade,
    "food_item_id" integer REFERENCES "food_items"("id"),
    "food_name" text NOT NULL,
    "food_image" text NOT NULL,
    "quantity" integer NOT NULL,
    "unit_price" integer NOT NULL,
    "total_price" integer NOT NULL,
    "customizations" jsonb DEFAULT '{}'::jsonb
  )`,
  `CREATE TABLE IF NOT EXISTS "payments" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_id" integer NOT NULL REFERENCES "orders"("id") ON DELETE cascade,
    "user_id" integer REFERENCES "users"("id"),
    "gateway" text NOT NULL,
    "gateway_order_id" text,
    "gateway_payment_id" text,
    "gateway_signature" text,
    "amount" integer NOT NULL,
    "currency" text DEFAULT 'INR' NOT NULL,
    "status" text DEFAULT 'created' NOT NULL,
    "refund_status" text DEFAULT 'none',
    "mode" text DEFAULT 'demo' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "tables" (
    "id" serial PRIMARY KEY NOT NULL,
    "table_number" text NOT NULL UNIQUE,
    "capacity" integer NOT NULL,
    "zone" text NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "reservations" (
    "id" serial PRIMARY KEY NOT NULL,
    "booking_code" text NOT NULL UNIQUE,
    "user_id" integer REFERENCES "users"("id"),
    "table_id" integer REFERENCES "tables"("id"),
    "guest_name" text NOT NULL,
    "guest_email" text NOT NULL,
    "guest_phone" text NOT NULL,
    "reservation_date" text NOT NULL,
    "reservation_time" text NOT NULL,
    "party_size" integer NOT NULL,
    "seating_preference" text DEFAULT 'Main Dining' NOT NULL,
    "special_requests" text,
    "status" text DEFAULT 'Pending' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "reviews" (
    "id" serial PRIMARY KEY NOT NULL,
    "user_id" integer REFERENCES "users"("id"),
    "food_item_id" integer REFERENCES "food_items"("id") ON DELETE cascade,
    "author_name" text NOT NULL,
    "rating" integer NOT NULL,
    "comment" text NOT NULL,
    "status" text DEFAULT 'approved' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "gallery" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" text NOT NULL,
    "category" text NOT NULL,
    "image_url" text NOT NULL,
    "caption" text NOT NULL,
    "sort_order" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "restaurant_settings" (
    "id" serial PRIMARY KEY NOT NULL,
    "restaurant_name" text NOT NULL,
    "tagline" text NOT NULL,
    "address" text NOT NULL,
    "phone" text NOT NULL,
    "email" text NOT NULL,
    "whatsapp_number" text NOT NULL,
    "latitude" real NOT NULL,
    "longitude" real NOT NULL,
    "opening_hours" jsonb NOT NULL,
    "delivery_fee" integer DEFAULT 60 NOT NULL,
    "free_delivery_threshold" integer DEFAULT 999 NOT NULL,
    "tax_rate_percent" integer DEFAULT 5 NOT NULL,
    "hero_headline" text NOT NULL,
    "hero_subheadline" text NOT NULL,
    "promo_banner_text" text NOT NULL,
    "promo_banner_active" boolean DEFAULT true NOT NULL,
    "admin_credential_hash" text,
    "updated_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "favorites" (
    "id" serial PRIMARY KEY NOT NULL,
    "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
    "food_item_id" integer NOT NULL REFERENCES "food_items"("id") ON DELETE cascade,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "contact_messages" (
    "id" serial PRIMARY KEY NOT NULL,
    "name" text NOT NULL,
    "email" text NOT NULL,
    "phone" text,
    "subject" text NOT NULL,
    "message" text NOT NULL,
    "status" text DEFAULT 'new' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "newsletter_subscribers" (
    "id" serial PRIMARY KEY NOT NULL,
    "email" text NOT NULL UNIQUE,
    "created_at" timestamp DEFAULT now() NOT NULL
  )`
];

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  cartItems: () => cartItems,
  contactMessages: () => contactMessages,
  coupons: () => coupons,
  cuisines: () => cuisines,
  customerAddresses: () => customerAddresses,
  favorites: () => favorites,
  foodCategories: () => foodCategories,
  foodItems: () => foodItems,
  foodItemsRelations: () => foodItemsRelations,
  gallery: () => gallery,
  newsletterSubscribers: () => newsletterSubscribers,
  orderItems: () => orderItems,
  orderItemsRelations: () => orderItemsRelations,
  orders: () => orders,
  ordersRelations: () => ordersRelations,
  payments: () => payments,
  reservations: () => reservations,
  restaurantSettings: () => restaurantSettings,
  reviews: () => reviews,
  roles: () => roles,
  tables: () => tables,
  users: () => users
});
import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  // 'admin' | 'staff' | 'customer'
  description: text("description").notNull()
});
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").unique(),
  // Firebase Auth UID or custom auth UUID
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash"),
  roleId: integer("role_id").references(() => roles.id),
  roleName: text("role_name").notNull().default("customer"),
  // 'admin' | 'customer'
  resetToken: text("reset_token"),
  resetExpiresAt: timestamp("reset_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var cuisines = pgTable("cuisines", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  regionGroup: text("region_group").notNull(),
  // 'Indian' | 'International'
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0)
});
var foodCategories = pgTable("food_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true)
});
var foodItems = pgTable("food_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  price: integer("price").notNull(),
  // In INR
  originalPrice: integer("original_price"),
  imageUrl: text("image_url").notNull(),
  cuisineId: integer("cuisine_id").references(() => cuisines.id).notNull(),
  categoryId: integer("category_id").references(() => foodCategories.id).notNull(),
  isVeg: boolean("is_veg").notNull().default(true),
  spiceLevel: text("spice_level").notNull().default("Medium"),
  // 'Mild' | 'Medium' | 'Spicy' | 'Extra Spicy'
  ingredients: jsonb("ingredients").$type().notNull().default([]),
  customizations: jsonb("customizations").$type().notNull().default([]),
  isPopular: boolean("is_popular").notNull().default(false),
  isRecommended: boolean("is_recommended").notNull().default(false),
  isSpecialOffer: boolean("is_special_offer").notNull().default(false),
  isCombo: boolean("is_combo").notNull().default(false),
  isAvailable: boolean("is_available").notNull().default(true),
  rating: real("rating").notNull().default(4.8),
  reviewCount: integer("review_count").notNull().default(24),
  prepTimeMins: integer("prep_time_mins").notNull().default(20),
  calories: integer("calories").notNull().default(420),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  sessionKey: text("session_key").notNull(),
  foodItemId: integer("food_item_id").references(() => foodItems.id, { onDelete: "cascade" }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  selectedCustomization: jsonb("selected_customization").$type().default({}),
  unitPrice: integer("unit_price").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var customerAddresses = pgTable("customer_addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  label: text("label").notNull().default("Home"),
  recipientName: text("recipient_name").notNull(),
  phone: text("phone").notNull(),
  street: text("street").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  description: text("description").notNull(),
  discountType: text("discount_type").notNull(),
  // 'percentage' | 'flat'
  discountValue: integer("discount_value").notNull(),
  minOrderAmount: integer("min_order_amount").notNull().default(0),
  maxDiscount: integer("max_discount"),
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userId: integer("user_id").references(() => users.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  deliveryAddress: jsonb("delivery_address").$type().notNull(),
  status: text("status").notNull().default("Pending"),
  subtotal: integer("subtotal").notNull(),
  discountAmount: integer("discount_amount").notNull().default(0),
  taxAmount: integer("tax_amount").notNull(),
  deliveryFee: integer("delivery_fee").notNull(),
  totalAmount: integer("total_amount").notNull(),
  couponCode: text("coupon_code"),
  paymentMethod: text("payment_method").notNull(),
  // 'razorpay' | 'cod'
  paymentStatus: text("payment_status").notNull().default("pending"),
  // 'pending' | 'paid' | 'failed' | 'refunded'
  specialInstructions: text("special_instructions"),
  estimatedDeliveryMins: integer("estimated_delivery_mins").notNull().default(35),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  foodItemId: integer("food_item_id").references(() => foodItems.id),
  foodName: text("food_name").notNull(),
  foodImage: text("food_image").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
  totalPrice: integer("total_price").notNull(),
  customizations: jsonb("customizations").$type().default({})
});
var payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  userId: integer("user_id").references(() => users.id),
  gateway: text("gateway").notNull(),
  // 'razorpay' | 'cod'
  gatewayOrderId: text("gateway_order_id"),
  gatewayPaymentId: text("gateway_payment_id"),
  gatewaySignature: text("gateway_signature"),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("INR"),
  status: text("status").notNull().default("created"),
  refundStatus: text("refund_status").default("none"),
  mode: text("mode").notNull().default("demo"),
  // 'live' | 'demo'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var tables = pgTable("tables", {
  id: serial("id").primaryKey(),
  tableNumber: text("table_number").notNull().unique(),
  capacity: integer("capacity").notNull(),
  zone: text("zone").notNull(),
  // 'Main Dining' | 'Chef Counter' | 'Private Lounge' | 'Patio'
  isActive: boolean("is_active").notNull().default(true)
});
var reservations = pgTable("reservations", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  userId: integer("user_id").references(() => users.id),
  tableId: integer("table_id").references(() => tables.id),
  guestName: text("guest_name").notNull(),
  guestEmail: text("guest_email").notNull(),
  guestPhone: text("guest_phone").notNull(),
  reservationDate: text("reservation_date").notNull(),
  // YYYY-MM-DD
  reservationTime: text("reservation_time").notNull(),
  // HH:MM
  partySize: integer("party_size").notNull(),
  seatingPreference: text("seating_preference").notNull().default("Main Dining"),
  specialRequests: text("special_requests"),
  status: text("status").notNull().default("Pending"),
  // 'Pending' | 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled' | 'Rejected'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  foodItemId: integer("food_item_id").references(() => foodItems.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  status: text("status").notNull().default("approved"),
  // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var gallery = pgTable("gallery", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  // 'Dishes' | 'Ambience' | 'Kitchen' | 'Events'
  imageUrl: text("image_url").notNull(),
  caption: text("caption").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var restaurantSettings = pgTable("restaurant_settings", {
  id: serial("id").primaryKey(),
  restaurantName: text("restaurant_name").notNull(),
  tagline: text("tagline").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  openingHours: jsonb("opening_hours").$type().notNull(),
  deliveryFee: integer("delivery_fee").notNull().default(60),
  freeDeliveryThreshold: integer("free_delivery_threshold").notNull().default(999),
  taxRatePercent: integer("tax_rate_percent").notNull().default(5),
  heroHeadline: text("hero_headline").notNull(),
  heroSubheadline: text("hero_subheadline").notNull(),
  promoBannerText: text("promo_banner_text").notNull(),
  promoBannerActive: boolean("promo_banner_active").notNull().default(true),
  adminCredentialHash: text("admin_credential_hash"),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var favorites = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  foodItemId: integer("food_item_id").references(() => foodItems.id, { onDelete: "cascade" }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var foodItemsRelations = relations(foodItems, ({ one, many }) => ({
  cuisine: one(cuisines, {
    fields: [foodItems.cuisineId],
    references: [cuisines.id]
  }),
  category: one(foodCategories, {
    fields: [foodItems.categoryId],
    references: [foodCategories.id]
  }),
  reviews: many(reviews)
}));
var ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id]
  }),
  items: many(orderItems),
  payments: many(payments)
}));
var orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  }),
  foodItem: one(foodItems, {
    fields: [orderItems.foodItemId],
    references: [foodItems.id]
  })
}));

// src/db/index.ts
var connectionString = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || process.env.POSTGRES_URL_NON_POOLING?.trim() || "";
var hasExternalPostgresConfig = Boolean(
  connectionString || process.env.SQL_HOST?.trim()
);
var createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = connectionString ? new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 15e3,
      ssl: connectionString.includes("sslmode=disable") || connectionString.includes("localhost") || connectionString.includes("127.0.0.1") ? false : { rejectUnauthorized: false }
    }) : new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
function getOrCreateDb() {
  if (global._activeDb) {
    return global._activeDb;
  }
  if (hasExternalPostgresConfig) {
    global._activeDb = drizzlePg(createPool(), { schema: schema_exports });
    return global._activeDb;
  }
  throw new Error(
    "Database is not initialized yet. Ensure ensureDatabaseReady() completes before querying."
  );
}
var db = new Proxy(
  {},
  {
    get(_target, prop, receiver) {
      const instance = getOrCreateDb();
      const value = Reflect.get(instance, prop, receiver);
      return typeof value === "function" ? value.bind(instance) : value;
    }
  }
);
async function ensureDatabaseReady() {
  if (!global._dbReadyPromise) {
    global._dbReadyPromise = (async () => {
      if (hasExternalPostgresConfig) {
        getOrCreateDb();
      } else {
        if (process.env.VERCEL) {
          throw new Error(
            "DATABASE_URL is not configured in Vercel Environment Variables. Add a PostgreSQL connection string (e.g. Neon or Supabase) and redeploy."
          );
        }
        const pglitePkg = "@electric-sql/pglite";
        const drizzlePglitePkg = "drizzle-orm/pglite";
        const [{ PGlite }, { drizzle: drizzlePglite }] = await Promise.all([
          import(pglitePkg),
          import(drizzlePglitePkg)
        ]);
        const dataDir = process.env.PGLITE_DATA_DIR?.trim() || path.resolve(process.cwd(), ".local-pgdata");
        const client = new PGlite(dataDir);
        await client.waitReady;
        global._pgliteClient = client;
        global._activeDb = drizzlePglite(client, { schema: schema_exports });
      }
      const active = getOrCreateDb();
      const check = await active.execute(sql`SELECT to_regclass('public.cuisines') AS reg`);
      const reg = check.rows?.[0]?.reg;
      if (!reg) {
        for (const stmt of BOOTSTRAP_STATEMENTS) {
          await active.execute(sql.raw(stmt));
        }
        console.log(
          hasExternalPostgresConfig ? "PostgreSQL schema initialized." : "Embedded local PostgreSQL schema initialized."
        );
      }
    })().catch((err) => {
      global._dbReadyPromise = void 0;
      throw err;
    });
  }
  return global._dbReadyPromise;
}

// src/db/seed.ts
import { count } from "drizzle-orm";
var IMG = {
  hero: "/src/assets/images/hero_feast_table_1795238539012.jpg",
  butterChicken: "/src/assets/images/dish_butter_chicken_naan_1795238538456.jpg",
  biryani: "/src/assets/images/dish_hyderabadi_biryani_1795238538221.jpg",
  dosa: "/src/assets/images/dish_masala_dosa_south_1795238538278.jpg",
  pasta: "/src/assets/images/dish_italian_truffle_pasta_1795238538014.jpg",
  ramen: "/src/assets/images/dish_asian_ramen_dimsum_1795238538342.jpg",
  seafood: "/src/assets/images/dish_seafood_grill_1795238538770.jpg",
  dessert: "/src/assets/images/dish_artisan_dessert_1795238538394.jpg",
  interior: "/src/assets/images/restaurant_interior_chef_1795238538526.jpg"
};
var seedPromise = null;
async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      console.error("Seed error:", err);
      throw err;
    });
  }
  return seedPromise;
}
async function runSeed() {
  await ensureDatabaseReady();
  const [{ value: cuisineCount }] = await db.select({ value: count() }).from(cuisines);
  if (Number(cuisineCount) > 0) {
    return;
  }
  console.log("Seeding Saffron & Ember multi-cuisine database...");
  await db.insert(roles).values([
    { name: "admin", description: "Full restaurant management, menu, order, and analytics access" },
    { name: "staff", description: "Kitchen and floor operations access" },
    { name: "customer", description: "Ordering, reservations, and review access" }
  ]).onConflictDoNothing();
  await db.insert(restaurantSettings).values({
    restaurantName: "Saffron & Ember",
    tagline: "Regional Indian Heritage & Global Wood-Fired Kitchen",
    address: "Plot 42, Road No. 12, Banjara Hills, Hyderabad, Telangana 500034",
    phone: "+91 40 4821 9000",
    email: "concierge@saffronandember.in",
    whatsappNumber: "914048219000",
    latitude: 17.4156,
    longitude: 78.4347,
    openingHours: [
      { day: "Monday", open: "11:30", close: "23:00", closed: false },
      { day: "Tuesday", open: "11:30", close: "23:00", closed: false },
      { day: "Wednesday", open: "11:30", close: "23:00", closed: false },
      { day: "Thursday", open: "11:30", close: "23:30", closed: false },
      { day: "Friday", open: "11:30", close: "00:00", closed: false },
      { day: "Saturday", open: "08:30", close: "00:00", closed: false },
      { day: "Sunday", open: "08:30", close: "23:30", closed: false }
    ],
    deliveryFee: 60,
    freeDeliveryThreshold: 999,
    taxRatePercent: 5,
    heroHeadline: "More Than Just Food, It's an Experience.",
    heroSubheadline: "From slow-sealed Hyderabadi copper handis and fiery Andhra coastal grills to hand-rolled black truffle tagliatelle and Tokyo tonkotsu.",
    promoBannerText: "Use code WELCOME20 for 20% off your first online order \xB7 Complimentary delivery above \u20B9999",
    promoBannerActive: true
  });
  const insertedCuisines = await db.insert(cuisines).values([
    { name: "North Indian", slug: "north-indian", regionGroup: "Indian", description: "Velvety tandoor gravies, saffron breads, and slow-simmered dals", imageUrl: IMG.butterChicken, sortOrder: 1 },
    { name: "South Indian", slug: "south-indian", regionGroup: "Indian", description: "Crisp fermented crepes, stone-ground chutneys, and aromatic tiffins", imageUrl: IMG.dosa, sortOrder: 2 },
    { name: "Andhra Cuisine", slug: "andhra-cuisine", regionGroup: "Indian", description: "Fiery Guntur chili roasts, gongura infusions, and bold coastal spice", imageUrl: IMG.seafood, sortOrder: 3 },
    { name: "Telangana Cuisine", slug: "telangana-cuisine", regionGroup: "Indian", description: "Rustic sesame-tamarind curries, jowar rotis, and peppered country roasts", imageUrl: IMG.butterChicken, sortOrder: 4 },
    { name: "Hyderabadi Cuisine", slug: "hyderabadi-cuisine", regionGroup: "Indian", description: "Royal Nizami kacchi dum biryanis, haleem, and saffron mirchi ka salan", imageUrl: IMG.biryani, sortOrder: 5 },
    { name: "Punjabi Cuisine", slug: "punjabi-cuisine", regionGroup: "Indian", description: "Charcoal-kissed tandoori platters, kulchas, and creamy makhani classics", imageUrl: IMG.butterChicken, sortOrder: 6 },
    { name: "Gujarati Cuisine", slug: "gujarati-cuisine", regionGroup: "Indian", description: "Delicate sweet-savory farsan, steamed dhokla, and spiced kadhi bowls", imageUrl: IMG.dosa, sortOrder: 7 },
    { name: "Bengali Cuisine", slug: "bengali-cuisine", regionGroup: "Indian", description: "Mustard-kissed kosha curries, panch phoron temperings, and syrupy sweets", imageUrl: IMG.seafood, sortOrder: 8 },
    { name: "Rajasthani Cuisine", slug: "rajasthani-cuisine", regionGroup: "Indian", description: "Desert royal Laal Maas, smoky dal baati churma, and ghee-rich delicacies", imageUrl: IMG.biryani, sortOrder: 9 },
    { name: "Kerala Cuisine", slug: "kerala-cuisine", regionGroup: "Indian", description: "Malabar coconut-pepper seafood roasts, appams, and curry-leaf stews", imageUrl: IMG.seafood, sortOrder: 10 },
    { name: "Italian", slug: "italian", regionGroup: "International", description: "Handmade bronze-die pasta, wood-fired sourdough pizza, and aged cheeses", imageUrl: IMG.pasta, sortOrder: 11 },
    { name: "Chinese", slug: "chinese", regionGroup: "International", description: "Wok-tossed Sichuan specials, hand-pleated crystal dim sum, and chili oils", imageUrl: IMG.ramen, sortOrder: 12 },
    { name: "Mexican", slug: "mexican", regionGroup: "International", description: "Charred chipotle street tacos, smoked mole bowls, and crisp churros", imageUrl: IMG.hero, sortOrder: 13 },
    { name: "Thai", slug: "thai", regionGroup: "International", description: "Fragrant galangal green curries, tamarind pad thai, and lemongrass broths", imageUrl: IMG.ramen, sortOrder: 14 },
    { name: "Continental", slug: "continental", regionGroup: "International", description: "Herb-crusted steaks, butter-poached fillets, and velvet jus reductions", imageUrl: IMG.seafood, sortOrder: 15 },
    { name: "Japanese", slug: "japanese", regionGroup: "International", description: "18-hour tonkotsu ramen, robata yakitori, and artisan miso glazes", imageUrl: IMG.ramen, sortOrder: 16 },
    { name: "Mediterranean", slug: "mediterranean", regionGroup: "International", description: "Za\u2019atar-charred grills, smoked hummus platters, and citrus olive oils", imageUrl: IMG.seafood, sortOrder: 17 }
  ]).returning();
  const cMap = Object.fromEntries(insertedCuisines.map((c) => [c.slug, c.id]));
  const insertedCategories = await db.insert(foodCategories).values([
    { name: "Breakfast", slug: "breakfast", description: "Morning tiffins, artisan dosas, and heritage breakfast plates", sortOrder: 1 },
    { name: "Starters", slug: "starters", description: "Charcoal kebabs, dim sum, and crisp small plates", sortOrder: 2 },
    { name: "Main Course", slug: "main-course", description: "Signature regional mains, pastas, and chef platters", sortOrder: 3 },
    { name: "Biryani", slug: "biryani", description: "Dum-sealed copper handi biryanis with aged basmati", sortOrder: 4 },
    { name: "Rice and Noodles", slug: "rice-and-noodles", description: "Hand-pulled ramen, wok noodles, and fragrant rice bowls", sortOrder: 5 },
    { name: "Curries", slug: "curries", description: "Slow-simmered gravies, coconut stews, and spice-rich masalas", sortOrder: 6 },
    { name: "Vegetarian", slug: "vegetarian", description: "Plant-forward regional classics and artisan vegetable dishes", sortOrder: 7 },
    { name: "Non-Vegetarian", slug: "non-vegetarian", description: "Free-range poultry, tender lamb, and signature meat plates", sortOrder: 8 },
    { name: "Seafood", slug: "seafood", description: "Coastal tiger prawns, seared sea bass, and Malabar fish roasts", sortOrder: 9 },
    { name: "Desserts", slug: "desserts", description: "Gold-leaf fusion sweets, tiramisu, and warm gulab jamun", sortOrder: 10 },
    { name: "Beverages", slug: "beverages", description: "Saffron lassis, smoked botanical mocktails, and filter coffee", sortOrder: 11 },
    { name: "Fast Food", slug: "fast-food", description: "Gourmet sliders, loaded street wraps, and crispy starters", sortOrder: 12 }
  ]).returning();
  const catMap = Object.fromEntries(insertedCategories.map((c) => [c.slug, c.id]));
  const menuSeed = [
    {
      name: "Nizami Kacchi Mutton Dum Biryani",
      slug: "nizami-kacchi-mutton-dum-biryani",
      description: "Slow-cooked overnight marinated Deccan lamb layered with Kashmiri saffron aged basmati, crisp birista shallots, and mint under a hand-sealed dough crust.",
      price: 640,
      originalPrice: 720,
      imageUrl: IMG.biryani,
      cuisineId: cMap["hyderabadi-cuisine"],
      categoryId: catMap["biryani"],
      isVeg: false,
      spiceLevel: "Spicy",
      ingredients: ["Aged Basmati Rice", "Deccan Goat Shoulder", "Kashmiri Saffron", "Fried Shallots", "Mint", "Clarified Ghee"],
      customizations: [
        { name: "Portion Size", required: true, options: [{ label: "Single Handi", priceDelta: 0 }, { label: "Royal Double Handi", priceDelta: 380 }] },
        { name: "Spice Level", required: true, options: [{ label: "Traditional Spicy", priceDelta: 0 }, { label: "Mild & Aromatic", priceDelta: 0 }, { label: "Nizami Extra Heat", priceDelta: 0 }] },
        { name: "Accompaniments", options: [{ label: "Extra Burani Raita & Mirchi Salan", priceDelta: 85 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: true,
      isCombo: false,
      rating: 4.9,
      reviewCount: 312,
      prepTimeMins: 28,
      calories: 780
    },
    {
      name: "Old Delhi Smoked Butter Chicken",
      slug: "old-delhi-smoked-butter-chicken",
      description: "Charcoal-roasted chicken tikka folded into a velvety vine-ripened tomato, fenugreek, and cultured butter makhani gravy. Served with blistered garlic naan.",
      price: 540,
      originalPrice: null,
      imageUrl: IMG.butterChicken,
      cuisineId: cMap["north-indian"],
      categoryId: catMap["curries"],
      isVeg: false,
      spiceLevel: "Mild",
      ingredients: ["Charred Chicken Tikka", "San Marzano Tomato", "Cultured Butter", "Kasuri Methi", "Garlic Naan"],
      customizations: [
        { name: "Bread Pairing", required: true, options: [{ label: "2 Garlic Butter Naan", priceDelta: 0 }, { label: "Truffle Cheese Kulcha", priceDelta: 110 }] },
        { name: "Richness", options: [{ label: "Classic Cream Swirl", priceDelta: 0 }, { label: "Extra Cultured Butter", priceDelta: 50 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.9,
      reviewCount: 284,
      prepTimeMins: 22,
      calories: 690
    },
    {
      name: "Mysore Ghee Roast Masala Dosa",
      slug: "mysore-ghee-roast-masala-dosa",
      description: "Paper-thin fermented heirloom rice crepe roasted in A2 cow ghee, layered with fiery red garlic chutney and turmeric-tempered potato masala.",
      price: 290,
      originalPrice: null,
      imageUrl: IMG.dosa,
      cuisineId: cMap["south-indian"],
      categoryId: catMap["breakfast"],
      isVeg: true,
      spiceLevel: "Medium",
      ingredients: ["Heirloom Rice Batter", "A2 Cow Ghee", "Curry Leaves", "Coconut Chutney", "Drumstick Sambar"],
      customizations: [
        { name: "Roast Style", required: true, options: [{ label: "Crisp Paper Roast", priceDelta: 0 }, { label: "Extra Ghee Karam", priceDelta: 45 }] },
        { name: "Morning Add-on", options: [{ label: "Medu Vada Pair", priceDelta: 95 }, { label: "Madras Filter Coffee", priceDelta: 75 }] }
      ],
      isPopular: true,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.8,
      reviewCount: 196,
      prepTimeMins: 15,
      calories: 440
    },
    {
      name: "Black Truffle Wild Mushroom Tagliatelle",
      slug: "black-truffle-wild-mushroom-tagliatelle",
      description: "Hand-rolled egg ribbon pasta tossed in aged Parmigiano-Reggiano emulsion, roasted chanterelles, cracked Sarawak pepper, and freshly shaved black truffle.",
      price: 680,
      originalPrice: 760,
      imageUrl: IMG.pasta,
      cuisineId: cMap["italian"],
      categoryId: catMap["main-course"],
      isVeg: true,
      spiceLevel: "Mild",
      ingredients: ["Artisan Egg Tagliatelle", "Umbrian Black Truffle", "Wild Chanterelles", "24-Month Parmigiano", "Thyme"],
      customizations: [
        { name: "Enhancements", options: [{ label: "Extra Shaved Black Truffle", priceDelta: 190 }, { label: "Chargrilled Burrata", priceDelta: 160 }] },
        { name: "Pasta Style", required: true, options: [{ label: "Classic Al Dente", priceDelta: 0 }, { label: "Gluten-Free Fusilli", priceDelta: 70 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: true,
      isCombo: false,
      rating: 4.9,
      reviewCount: 175,
      prepTimeMins: 20,
      calories: 610
    },
    {
      name: "Tokyo Black Garlic Tonkotsu & Crystal Dim Sum",
      slug: "tokyo-black-garlic-tonkotsu-ramen",
      description: "18-hour simmered savory broth with springy alkaline noodles, soy-cured ajitama egg, charred sesame greens, and three chili-oil dumplings.",
      price: 590,
      originalPrice: null,
      imageUrl: IMG.ramen,
      cuisineId: cMap["japanese"],
      categoryId: catMap["rice-and-noodles"],
      isVeg: false,
      spiceLevel: "Medium",
      ingredients: ["Handmade Ramen Noodles", "Black Garlic Tare", "Soy-Marinated Egg", "Crystal Dumplings", "Nori"],
      customizations: [
        { name: "Chili Oil", required: true, options: [{ label: "House Crispy Rayu", priceDelta: 0 }, { label: "Mild Broth Only", priceDelta: 0 }, { label: "Carolina Reaper Rayu", priceDelta: 35 }] },
        { name: "Extra Toppings", options: [{ label: "Extra Ajitama Egg & Nori", priceDelta: 80 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: true,
      rating: 4.8,
      reviewCount: 162,
      prepTimeMins: 18,
      calories: 640
    },
    {
      name: "Malabar Saffron Tiger Prawns & Sea Bass",
      slug: "malabar-saffron-tiger-prawns-sea-bass",
      description: "Charcoal-grilled jumbo tiger prawns and crispy-skin coastal sea bass glazed with Tellicherry black pepper, saffron herb butter, and charred lemon.",
      price: 890,
      originalPrice: 980,
      imageUrl: IMG.seafood,
      cuisineId: cMap["kerala-cuisine"],
      categoryId: catMap["seafood"],
      isVeg: false,
      spiceLevel: "Medium",
      ingredients: ["Wild Tiger Prawns", "Coastal Sea Bass", "Tellicherry Pepper", "Saffron Butter", "Charred Lemon"],
      customizations: [
        { name: "Side Pairing", required: true, options: [{ label: "2 Flaky Malabar Parottas", priceDelta: 0 }, { label: "Herb Garlic Mash", priceDelta: 60 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: true,
      isCombo: false,
      rating: 4.9,
      reviewCount: 141,
      prepTimeMins: 25,
      calories: 520
    },
    {
      name: "Saffron Pistachio Tres Leches & Gold Chocolate Tart",
      slug: "saffron-pistachio-tres-leches-duo",
      description: "Warm cardamom gulab jamun paired with saffron-infused milk sponge, roasted Iranian pistachios, and a 70% dark chocolate ganache tart topped with edible gold leaf.",
      price: 420,
      originalPrice: null,
      imageUrl: IMG.dessert,
      cuisineId: cMap["continental"],
      categoryId: catMap["desserts"],
      isVeg: true,
      spiceLevel: "Mild",
      ingredients: ["Kashmiri Saffron Milk", "Iranian Pistachios", "70% Valrhona Dark Chocolate", "Cardamom", "Gold Leaf"],
      customizations: [
        { name: "Serving Style", required: true, options: [{ label: "Chilled Sponge + Warm Jamun", priceDelta: 0 }, { label: "Add Vanilla Bean Gelato", priceDelta: 90 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.9,
      reviewCount: 218,
      prepTimeMins: 12,
      calories: 490
    },
    {
      name: "Guntur Mirchi Kodi Vepudu (Andhra Roast)",
      slug: "guntur-mirchi-kodi-vepudu",
      description: "Bone-in country chicken pan-roasted with crushed Guntur red chilies, fresh curry leaves, roasted cashew dust, and shallots.",
      price: 470,
      originalPrice: null,
      imageUrl: IMG.hero,
      cuisineId: cMap["andhra-cuisine"],
      categoryId: catMap["starters"],
      isVeg: false,
      spiceLevel: "Extra Spicy",
      ingredients: ["Country Chicken", "Guntur Chili", "Curry Leaves", "Roasted Cashews", "Cold-Pressed Sesame Oil"],
      customizations: [
        { name: "Heat Profile", required: true, options: [{ label: "Authentic Andhra Fiery", priceDelta: 0 }, { label: "Medium Spice", priceDelta: 0 }] }
      ],
      isPopular: false,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.8,
      reviewCount: 132,
      prepTimeMins: 22,
      calories: 510
    },
    {
      name: "Telangana Golichina Mamsam & Jowar Roti",
      slug: "telangana-golichina-mamsam",
      description: "Peppery Telangana slow-braised lamb morsels caramelized with crushed coriander seeds, garlic cloves, and hand-patted sorghum rotis.",
      price: 590,
      originalPrice: null,
      imageUrl: IMG.butterChicken,
      cuisineId: cMap["telangana-cuisine"],
      categoryId: catMap["non-vegetarian"],
      isVeg: false,
      spiceLevel: "Spicy",
      ingredients: ["Tender Lamb", "Coriander Seeds", "Jowar Flour", "Black Pepper", "Ginger Garlic"],
      customizations: [
        { name: "Bread Choice", required: true, options: [{ label: "2 Jowar Rotis", priceDelta: 0 }, { label: "Ghee Bagara Rice", priceDelta: 65 }] }
      ],
      isPopular: false,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.7,
      reviewCount: 94,
      prepTimeMins: 25,
      calories: 630
    },
    {
      name: "Amritsari Tandoori Paneer Tikka & Dal Makhani",
      slug: "amritsari-paneer-tikka-dal-makhani",
      description: "Charcoal-blistered cottage cheese marinated in hung curd and ajwain, paired with 24-hour slow-simmered black lentil dal makhani.",
      price: 490,
      originalPrice: 560,
      imageUrl: IMG.butterChicken,
      cuisineId: cMap["punjabi-cuisine"],
      categoryId: catMap["vegetarian"],
      isVeg: true,
      spiceLevel: "Medium",
      ingredients: ["Artisan Malai Paneer", "Whole Urad Lentils", "Ajwain", "Smoked Ghee", "Cream"],
      customizations: [
        { name: "Combo Upgrade", options: [{ label: "Add 2 Butter Kulchas", priceDelta: 110 }] }
      ],
      isPopular: true,
      isRecommended: false,
      isSpecialOffer: true,
      isCombo: true,
      rating: 4.8,
      reviewCount: 205,
      prepTimeMins: 20,
      calories: 670
    },
    {
      name: "Kathiyawadi Undhiyu & Saffron Khandvi Platter",
      slug: "kathiyawadi-undhiyu-khandvi-platter",
      description: "Traditional winter earthen-pot vegetables spiced with coconut-cilantro masala, accompanied by delicate tempered gram-flour rolls and masala chaas.",
      price: 380,
      originalPrice: null,
      imageUrl: IMG.dosa,
      cuisineId: cMap["gujarati-cuisine"],
      categoryId: catMap["vegetarian"],
      isVeg: true,
      spiceLevel: "Mild",
      ingredients: ["Surti Papdi", "Purple Yam", "Gram Flour", "Mustard Seeds", "Fresh Coconut"],
      customizations: [
        { name: "Side Bread", required: true, options: [{ label: "3 Bajra Rotlas", priceDelta: 0 }, { label: "4 Methi Theplas", priceDelta: 40 }] }
      ],
      isPopular: false,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: true,
      rating: 4.6,
      reviewCount: 78,
      prepTimeMins: 20,
      calories: 480
    },
    {
      name: "Kolkata Kosha Mangsho & Basanti Pulao",
      slug: "kolkata-kosha-mangsho-basanti-pulao",
      description: "Slow-caramelized Bengali mutton curry steeped in mustard oil and whole garam masala, paired with sweet-spiced gobindobhog saffron pulao.",
      price: 620,
      originalPrice: null,
      imageUrl: IMG.biryani,
      cuisineId: cMap["bengali-cuisine"],
      categoryId: catMap["main-course"],
      isVeg: false,
      spiceLevel: "Medium",
      ingredients: ["Gobindobhog Rice", "Slow-Braised Mutton", "Kachi Ghani Mustard Oil", "Cashews", "Raisins"],
      customizations: [
        { name: "Portion", required: true, options: [{ label: "Classic Platter", priceDelta: 0 }, { label: "Add 2 Flaky Luchis", priceDelta: 70 }] }
      ],
      isPopular: false,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: true,
      rating: 4.8,
      reviewCount: 112,
      prepTimeMins: 26,
      calories: 740
    },
    {
      name: "Jodhpuri Laal Maas & Bati Platter",
      slug: "jodhpuri-laal-maas-bati",
      description: "Fiery Rajasthani royal mutton simmered in Mathania red chili paste, smoked clove oil, and yogurt, served with ghee-dipped baked wheat batis.",
      price: 650,
      originalPrice: null,
      imageUrl: IMG.hero,
      cuisineId: cMap["rajasthani-cuisine"],
      categoryId: catMap["curries"],
      isVeg: false,
      spiceLevel: "Extra Spicy",
      ingredients: ["Mathania Red Chili", "Prime Lamb", "Whole Wheat Batis", "Desi Ghee", "Smoked Clove"],
      customizations: [
        { name: "Spice Adjustment", required: true, options: [{ label: "Royal Mathania Heat", priceDelta: 0 }, { label: "Balanced Spice", priceDelta: 0 }] }
      ],
      isPopular: false,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.8,
      reviewCount: 119,
      prepTimeMins: 26,
      calories: 790
    },
    {
      name: "Sichuan Chili Oil Crystal Dim Sum & Hakka Noodles",
      slug: "sichuan-crystal-dim-sum-hakka-noodles",
      description: "Hand-pleated translucent wild mushroom and water chestnut dumplings drizzled with roasted Sichuan peppercorn oil and wok-charred hakka noodles.",
      price: 440,
      originalPrice: null,
      imageUrl: IMG.ramen,
      cuisineId: cMap["chinese"],
      categoryId: catMap["rice-and-noodles"],
      isVeg: true,
      spiceLevel: "Spicy",
      ingredients: ["Wheat Starch Wrappers", "Shiitake Mushrooms", "Sichuan Peppercorn", "Wok Noodles", "Scallions"],
      customizations: [
        { name: "Protein Option", required: true, options: [{ label: "Wild Mushroom & Tofu (Veg)", priceDelta: 0 }, { label: "Prawn & Chive Upgrade", priceDelta: 140 }] }
      ],
      isPopular: true,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: true,
      rating: 4.7,
      reviewCount: 158,
      prepTimeMins: 16,
      calories: 530
    },
    {
      name: "Bangkok Crispy Basil Thai Green Curry",
      slug: "bangkok-thai-green-curry",
      description: "Stone-pounded green chili, lemongrass, and galangal coconut curry with baby eggplant, charred bamboo shoots, and steamed jasmine rice.",
      price: 460,
      originalPrice: null,
      imageUrl: IMG.ramen,
      cuisineId: cMap["thai"],
      categoryId: catMap["curries"],
      isVeg: true,
      spiceLevel: "Spicy",
      ingredients: ["Fresh Coconut Cream", "Thai Basil", "Galangal", "Kaffir Lime Leaf", "Jasmine Rice"],
      customizations: [
        { name: "Protein Choice", required: true, options: [{ label: "Silken Tofu & Veggies (Veg)", priceDelta: 0 }, { label: "Free-Range Chicken", priceDelta: 90 }, { label: "Tiger Prawns", priceDelta: 170 }] }
      ],
      isPopular: false,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.7,
      reviewCount: 109,
      prepTimeMins: 18,
      calories: 560
    },
    {
      name: "Oaxaca Smoked Chipotle Tacos & Loaded Nachos",
      slug: "oaxaca-chipotle-tacos-street-platter",
      description: "Heirloom blue-corn tortillas filled with charred chipotle-lime avocado, pickled red onions, queso fresco, and fire-roasted salsa negra.",
      price: 390,
      originalPrice: 450,
      imageUrl: IMG.hero,
      cuisineId: cMap["mexican"],
      categoryId: catMap["fast-food"],
      isVeg: true,
      spiceLevel: "Medium",
      ingredients: ["Blue Corn Tortillas", "Hass Avocado", "Chipotle Adobo", "Queso Fresco", "Lime Crema"],
      customizations: [
        { name: "Filling", required: true, options: [{ label: "Charred Jackfruit & Avocado (Veg)", priceDelta: 0 }, { label: "Chipotle Grilled Chicken", priceDelta: 80 }] }
      ],
      isPopular: false,
      isRecommended: false,
      isSpecialOffer: true,
      isCombo: false,
      rating: 4.7,
      reviewCount: 134,
      prepTimeMins: 14,
      calories: 490
    },
    {
      name: "Aegean Za\u2019atar Grilled Halloumi & Mezze Platter",
      slug: "aegean-zaatar-halloumi-mezze-platter",
      description: "Charred Cypriot halloumi brushed with pomegranate molasses, smoky baba ganoush, truffle hummus, warm pita, and olive-oil grilled prawns option.",
      price: 480,
      originalPrice: null,
      imageUrl: IMG.seafood,
      cuisineId: cMap["mediterranean"],
      categoryId: catMap["starters"],
      isVeg: true,
      spiceLevel: "Mild",
      ingredients: ["Cypriot Halloumi", "Tahini Hummus", "Smoked Eggplant", "Za\u2019atar", "Wood-Fired Pita"],
      customizations: [
        { name: "Add Grill Skewer", options: [{ label: "Harissa Chicken Skewers", priceDelta: 140 }, { label: "Extra Warm Pita", priceDelta: 55 }] }
      ],
      isPopular: false,
      isRecommended: true,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.8,
      reviewCount: 88,
      prepTimeMins: 15,
      calories: 520
    },
    {
      name: "Kashmiri Saffron Rose Badam Lassi & Cold Brew Tonic",
      slug: "kashmiri-saffron-rose-lassi-beverage",
      description: "Chilled hand-churned probiotic yogurt whipped with Kashmiri saffron strands, edible rose petals, toasted almonds, or sparkling citrus espresso tonic.",
      price: 210,
      originalPrice: null,
      imageUrl: IMG.dessert,
      cuisineId: cMap["north-indian"],
      categoryId: catMap["beverages"],
      isVeg: true,
      spiceLevel: "Mild",
      ingredients: ["Cultured Curd", "Kashmiri Saffron", "Damask Rose Water", "Toasted Almonds", "Cardamom"],
      customizations: [
        { name: "Beverage Selection", required: true, options: [{ label: "Saffron Rose Badam Lassi", priceDelta: 0 }, { label: "Smoked Yuzu Espresso Tonic", priceDelta: 20 }, { label: "Madras Brass Filter Coffee", priceDelta: -30 }] }
      ],
      isPopular: true,
      isRecommended: false,
      isSpecialOffer: false,
      isCombo: false,
      rating: 4.9,
      reviewCount: 245,
      prepTimeMins: 8,
      calories: 230
    },
    {
      name: "Grand Royal Multi-Cuisine Tasting Box (For 2)",
      slug: "grand-royal-multi-cuisine-tasting-box",
      description: "Curated chef combo featuring Hyderabadi Chicken Dum Biryani, Butter Chicken, 2 Garlic Naans, Truffle Mushroom Arancini, and Saffron Gulab Jamun.",
      price: 1290,
      originalPrice: 1580,
      imageUrl: IMG.hero,
      cuisineId: cMap["hyderabadi-cuisine"],
      categoryId: catMap["main-course"],
      isVeg: false,
      spiceLevel: "Medium",
      ingredients: ["Hyderabadi Biryani", "Butter Chicken", "Garlic Naan", "Truffle Arancini", "Saffron Gulab Jamun"],
      customizations: [
        { name: "Preference", required: true, options: [{ label: "Signature Non-Veg Feast", priceDelta: 0 }, { label: "Royal Veg Subz Feast", priceDelta: -140 }] }
      ],
      isPopular: true,
      isRecommended: true,
      isSpecialOffer: true,
      isCombo: true,
      rating: 4.9,
      reviewCount: 267,
      prepTimeMins: 30,
      calories: 1420
    }
  ];
  const insertedItems = await db.insert(foodItems).values(menuSeed).returning();
  const insertedTables = await db.insert(tables).values([
    { tableNumber: "M-01", capacity: 2, zone: "Main Dining", isActive: true },
    { tableNumber: "M-02", capacity: 4, zone: "Main Dining", isActive: true },
    { tableNumber: "M-03", capacity: 4, zone: "Main Dining", isActive: true },
    { tableNumber: "M-04", capacity: 6, zone: "Main Dining", isActive: true },
    { tableNumber: "C-01", capacity: 2, zone: "Chef Counter", isActive: true },
    { tableNumber: "C-02", capacity: 4, zone: "Chef Counter", isActive: true },
    { tableNumber: "P-01", capacity: 8, zone: "Private Lounge", isActive: true },
    { tableNumber: "T-01", capacity: 4, zone: "Patio", isActive: true }
  ]).returning();
  await db.insert(coupons).values([
    {
      code: "WELCOME20",
      description: "20% off on orders above \u20B9500 (up to \u20B9250)",
      discountType: "percentage",
      discountValue: 20,
      minOrderAmount: 500,
      maxDiscount: 250,
      isActive: true
    },
    {
      code: "EMBER150",
      description: "Flat \u20B9150 off on orders above \u20B9800",
      discountType: "flat",
      discountValue: 150,
      minOrderAmount: 800,
      maxDiscount: null,
      isActive: true
    },
    {
      code: "FEAST15",
      description: "15% off on family combos & biryanis",
      discountType: "percentage",
      discountValue: 15,
      minOrderAmount: 900,
      maxDiscount: 350,
      isActive: true
    }
  ]);
  const [sampleUser] = await db.insert(users).values([
    {
      email: "aarav.mehta@example.com",
      name: "Aarav Mehta",
      phone: "+91 98490 11223",
      roleName: "customer"
    },
    {
      email: "priya.nair@example.com",
      name: "Priya Nair",
      phone: "+91 98491 44556",
      roleName: "customer"
    }
  ]).returning();
  const sampleOrdersData = [
    {
      orderNumber: "SE-2026-1041",
      userId: sampleUser.id,
      customerName: "Aarav Mehta",
      customerEmail: "aarav.mehta@example.com",
      customerPhone: "+91 98490 11223",
      deliveryAddress: {
        recipientName: "Aarav Mehta",
        phone: "+91 98490 11223",
        street: "14 Lotus Enclave, Jubilee Hills",
        city: "Hyderabad",
        state: "Telangana",
        postalCode: "500033"
      },
      status: "Delivered",
      subtotal: 1180,
      discountAmount: 150,
      taxAmount: 52,
      deliveryFee: 0,
      totalAmount: 1082,
      couponCode: "EMBER150",
      paymentMethod: "razorpay",
      paymentStatus: "paid",
      createdAt: new Date(Date.now() - 1e3 * 60 * 60 * 72)
    },
    {
      orderNumber: "SE-2026-1042",
      userId: sampleUser.id,
      customerName: "Priya Nair",
      customerEmail: "priya.nair@example.com",
      customerPhone: "+91 98491 44556",
      deliveryAddress: {
        recipientName: "Priya Nair",
        phone: "+91 98491 44556",
        street: "82 Road No 3, Banjara Hills",
        city: "Hyderabad",
        state: "Telangana",
        postalCode: "500034"
      },
      status: "Preparing",
      subtotal: 1570,
      discountAmount: 250,
      taxAmount: 66,
      deliveryFee: 0,
      totalAmount: 1386,
      couponCode: "WELCOME20",
      paymentMethod: "razorpay",
      paymentStatus: "paid",
      createdAt: new Date(Date.now() - 1e3 * 60 * 45)
    },
    {
      orderNumber: "SE-2026-1043",
      userId: null,
      customerName: "Rohan Deshmukh",
      customerEmail: "rohan.d@example.com",
      customerPhone: "+91 99887 66554",
      deliveryAddress: {
        recipientName: "Rohan Deshmukh",
        phone: "+91 99887 66554",
        street: "304 Cyber Towers Lane, Madhapur",
        city: "Hyderabad",
        state: "Telangana",
        postalCode: "500081"
      },
      status: "Pending",
      subtotal: 930,
      discountAmount: 0,
      taxAmount: 47,
      deliveryFee: 60,
      totalAmount: 1037,
      couponCode: null,
      paymentMethod: "cod",
      paymentStatus: "pending",
      createdAt: new Date(Date.now() - 1e3 * 60 * 12)
    }
  ];
  const insertedOrders = await db.insert(orders).values(sampleOrdersData).returning();
  await db.insert(orderItems).values([
    {
      orderId: insertedOrders[0].id,
      foodItemId: insertedItems[0].id,
      foodName: insertedItems[0].name,
      foodImage: insertedItems[0].imageUrl,
      quantity: 1,
      unitPrice: 640,
      totalPrice: 640,
      customizations: { "Portion Size": "Single Handi" }
    },
    {
      orderId: insertedOrders[0].id,
      foodItemId: insertedItems[1].id,
      foodName: insertedItems[1].name,
      foodImage: insertedItems[1].imageUrl,
      quantity: 1,
      unitPrice: 540,
      totalPrice: 540,
      customizations: { "Bread Pairing": "2 Garlic Butter Naan" }
    },
    {
      orderId: insertedOrders[1].id,
      foodItemId: insertedItems[3].id,
      foodName: insertedItems[3].name,
      foodImage: insertedItems[3].imageUrl,
      quantity: 1,
      unitPrice: 680,
      totalPrice: 680,
      customizations: {}
    },
    {
      orderId: insertedOrders[1].id,
      foodItemId: insertedItems[5].id,
      foodName: insertedItems[5].name,
      foodImage: insertedItems[5].imageUrl,
      quantity: 1,
      unitPrice: 890,
      totalPrice: 890,
      customizations: {}
    },
    {
      orderId: insertedOrders[2].id,
      foodItemId: insertedItems[4].id,
      foodName: insertedItems[4].name,
      foodImage: insertedItems[4].imageUrl,
      quantity: 1,
      unitPrice: 590,
      totalPrice: 590,
      customizations: {}
    },
    {
      orderId: insertedOrders[2].id,
      foodItemId: insertedItems[2].id,
      foodName: insertedItems[2].name,
      foodImage: insertedItems[2].imageUrl,
      quantity: 1,
      unitPrice: 340,
      totalPrice: 340,
      customizations: {}
    }
  ]);
  await db.insert(payments).values([
    {
      orderId: insertedOrders[0].id,
      userId: sampleUser.id,
      gateway: "razorpay",
      gatewayOrderId: "order_demo_1041",
      gatewayPaymentId: "pay_demo_1041",
      amount: 1082,
      status: "captured",
      mode: "demo"
    },
    {
      orderId: insertedOrders[1].id,
      userId: sampleUser.id,
      gateway: "razorpay",
      gatewayOrderId: "order_demo_1042",
      gatewayPaymentId: "pay_demo_1042",
      amount: 1386,
      status: "captured",
      mode: "demo"
    },
    {
      orderId: insertedOrders[2].id,
      userId: null,
      gateway: "cod",
      amount: 1037,
      status: "cod_pending",
      mode: "demo"
    }
  ]);
  const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  await db.insert(reservations).values([
    {
      bookingCode: "RES-8841",
      userId: sampleUser.id,
      tableId: insertedTables[1].id,
      guestName: "Aarav Mehta",
      guestEmail: "aarav.mehta@example.com",
      guestPhone: "+91 98490 11223",
      reservationDate: todayStr,
      reservationTime: "19:30",
      partySize: 4,
      seatingPreference: "Main Dining",
      specialRequests: "Anniversary dessert candle",
      status: "Confirmed"
    },
    {
      bookingCode: "RES-8842",
      userId: null,
      tableId: insertedTables[4].id,
      guestName: "Kavya Reddy",
      guestEmail: "kavya.r@example.com",
      guestPhone: "+91 98499 77881",
      reservationDate: todayStr,
      reservationTime: "20:30",
      partySize: 2,
      seatingPreference: "Chef Counter",
      specialRequests: "Nut allergy in party",
      status: "Pending"
    }
  ]);
  await db.insert(reviews).values([
    {
      foodItemId: insertedItems[0].id,
      authorName: "Vikramaditya Rao",
      rating: 5,
      comment: "The copper-sealed Kacchi Dum Biryani rivals Hyderabad\u2019s heritage kitchens, and the black truffle pasta for the kids was unforgettable.",
      status: "approved"
    },
    {
      foodItemId: insertedItems[3].id,
      authorName: "Ananya Sharma",
      rating: 5,
      comment: "Remarkable balance of ambience and culinary precision. The Malabar tiger prawns and saffron tres leches are worth a dedicated visit.",
      status: "approved"
    },
    {
      foodItemId: insertedItems[2].id,
      authorName: "Siddharth Menon",
      rating: 5,
      comment: "Breakfast Ghee Roast Masala Dosa with brass-tumbler filter coffee on Sunday morning is unmatched in Banjara Hills.",
      status: "approved"
    },
    {
      foodItemId: insertedItems[1].id,
      authorName: "Elena Vance",
      rating: 5,
      comment: "Seamless table service, glowing open-hearth kitchen, and extraordinary regional depth across both Indian and international plates.",
      status: "approved"
    }
  ]);
  await db.insert(gallery).values([
    { title: "The Grand Signature Table", category: "Dishes", imageUrl: IMG.hero, caption: "Saffron copper handi biryani, charred tandoor skewers, and candlelit hospitality.", sortOrder: 1 },
    { title: "Open Hearth & Chef\u2019s Pass", category: "Kitchen", imageUrl: IMG.interior, caption: "Executive Chef plating coastal grills beside our glowing brass-hooded kitchen.", sortOrder: 2 },
    { title: "Old Delhi Smoked Butter Chicken", category: "Dishes", imageUrl: IMG.butterChicken, caption: "Velvety makhani gravy finished with fenugreek and blistered garlic naan.", sortOrder: 3 },
    { title: "Nizami Dum Biryani Handi", category: "Dishes", imageUrl: IMG.biryani, caption: "Aged basmati steamed with Kashmiri saffron and crisp fried shallots.", sortOrder: 4 },
    { title: "Handmade Black Truffle Tagliatelle", category: "Dishes", imageUrl: IMG.pasta, caption: "Fresh egg ribbons folded with wild chanterelles and aged Parmigiano.", sortOrder: 5 },
    { title: "Tokyo Tonkotsu & Crystal Dim Sum", category: "Dishes", imageUrl: IMG.ramen, caption: "18-hour simmered broth and chili-oil dumplings.", sortOrder: 6 },
    { title: "Malabar Coastal Grill", category: "Dishes", imageUrl: IMG.seafood, caption: "Tellicherry-spiced wild tiger prawns and seared sea bass.", sortOrder: 7 },
    { title: "Saffron & Gold Leaf Finale", category: "Dishes", imageUrl: IMG.dessert, caption: "Artisan gulab jamun tres leches and 70% dark chocolate ganache tart.", sortOrder: 8 }
  ]);
  console.log("Seed completed successfully.");
}

// src/lib/firebase-admin.ts
import crypto from "node:crypto";
import fs from "node:fs";
import path2 from "node:path";
var FIREBASE_PUBLIC_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
var certCache = null;
var inFlightCertFetch = null;
function getFirebaseProjectId() {
  if (process.env.FIREBASE_PROJECT_ID?.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  try {
    const cfgPath = path2.resolve(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
      if (parsed.projectId) return parsed.projectId;
    }
  } catch {
  }
  return "reflecting-portfolio-0ggh3";
}
function parseMaxAgeSeconds(cacheControl) {
  if (!cacheControl) return 3600;
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) return 3600;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 3600;
}
async function fetchPublicCerts(forceRefresh = false) {
  const nowMs = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAt > nowMs) {
    return certCache.certs;
  }
  if (!inFlightCertFetch) {
    inFlightCertFetch = (async () => {
      const res = await fetch(FIREBASE_PUBLIC_CERTS_URL);
      if (!res.ok) {
        throw new Error(`Failed to fetch Firebase public certificates (${res.status}).`);
      }
      const certs = await res.json();
      const maxAgeSeconds = parseMaxAgeSeconds(res.headers.get("cache-control"));
      certCache = {
        certs,
        expiresAt: Date.now() + maxAgeSeconds * 1e3
      };
      return certs;
    })().finally(() => {
      inFlightCertFetch = null;
    });
  }
  return inFlightCertFetch;
}
async function getCertificateForKid(kid) {
  const certs = await fetchPublicCerts(false);
  if (certs[kid]) {
    return certs[kid];
  }
  const refreshed = await fetchPublicCerts(true);
  if (!refreshed[kid]) {
    throw new Error("Firebase public key for token kid not found.");
  }
  return refreshed[kid];
}
async function verifyFirebaseIdToken(idToken) {
  if (!idToken || typeof idToken !== "string") {
    throw new Error("Invalid Firebase ID token.");
  }
  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed Firebase ID token.");
  }
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(encodedHeader, "base64url").toString("utf8"));
    payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    throw new Error("Unable to decode Firebase ID token.");
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    throw new Error("Invalid Firebase ID token algorithm or key ID.");
  }
  const projectId = getFirebaseProjectId();
  const now = Math.floor(Date.now() / 1e3);
  const skewSeconds = 60;
  if (typeof payload.exp !== "number" || payload.exp <= now - skewSeconds) {
    throw new Error("Firebase ID token has expired.");
  }
  if (typeof payload.iat !== "number" || payload.iat > now + skewSeconds) {
    throw new Error("Firebase ID token issued-at time is invalid.");
  }
  if (payload.auth_time !== void 0 && (typeof payload.auth_time !== "number" || payload.auth_time > now + skewSeconds)) {
    throw new Error("Firebase ID token auth_time is invalid.");
  }
  if (payload.aud !== projectId) {
    throw new Error("Firebase ID token audience mismatch.");
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error("Firebase ID token issuer mismatch.");
  }
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    throw new Error("Firebase ID token subject is invalid.");
  }
  const cert = await getCertificateForKid(header.kid);
  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();
  const signature = Buffer.from(encodedSignature, "base64url");
  if (!verifier.verify(cert, signature)) {
    throw new Error("Firebase ID token signature verification failed.");
  }
  return {
    ...payload,
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : void 0,
    name: typeof payload.name === "string" ? payload.name : void 0
  };
}
var adminAuth = {
  verifyIdToken: verifyFirebaseIdToken
};

// src/lib/security.ts
import crypto2 from "node:crypto";
var SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16 ? process.env.SESSION_SECRET : crypto2.randomBytes(32).toString("hex");
function hashPassword(password) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const derived = crypto2.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto2.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto2.timingSafeEqual(derived, original);
}
function signSessionToken(payload, ttlSeconds = 60 * 60 * 24 * 7) {
  const fullPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1e3) + ttlSeconds
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const sig = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifySessionToken(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto2.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto2.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!decoded || typeof decoded.userId !== "number" || decoded.exp < Math.floor(Date.now() / 1e3)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
function verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, secret) {
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto2.createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(razorpaySignature);
  return a.length === b.length && crypto2.timingSafeEqual(a, b);
}

// src/middleware/auth.ts
import { eq } from "drizzle-orm";
var OWNER_ADMIN_EMAIL = "reethikabasava@gmail.com";
async function upsertFirebaseUser(uid, email, name) {
  const cleanEmail = email.toLowerCase().trim();
  const isOwnerAdmin = cleanEmail === OWNER_ADMIN_EMAIL;
  const roleName = isOwnerAdmin ? "admin" : "customer";
  try {
    const existing = await db.select().from(users).where(eq(users.email, cleanEmail)).limit(1);
    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = isOwnerAdmin ? "admin" : current.roleName;
      const [updated] = await db.update(users).set({
        uid,
        name: current.name || name || cleanEmail.split("@")[0],
        roleName: nextRole
      }).where(eq(users.id, current.id)).returning();
      return {
        id: updated.id,
        uid: updated.uid,
        email: updated.email,
        name: updated.name,
        phone: updated.phone,
        roleName: updated.roleName
      };
    }
    const roleRows = await db.select().from(roles).where(eq(roles.name, roleName)).limit(1);
    const [inserted] = await db.insert(users).values({
      uid,
      email: cleanEmail,
      name: name || cleanEmail.split("@")[0],
      roleId: roleRows[0]?.id ?? null,
      roleName
    }).onConflictDoUpdate({
      target: users.email,
      set: { uid }
    }).returning();
    return {
      id: inserted.id,
      uid: inserted.uid,
      email: inserted.email,
      name: inserted.name,
      phone: inserted.phone,
      roleName: inserted.roleName
    };
  } catch (err) {
    console.error("Failed to upsert Firebase user:", err);
    throw new Error("Authentication synchronization failed.", { cause: err });
  }
}
async function resolveAuthFromHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;
  const session = verifySessionToken(token);
  if (session) {
    try {
      const rows = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
      if (rows.length > 0) {
        const u = rows[0];
        return {
          id: u.id,
          uid: u.uid,
          email: u.email,
          name: u.name,
          phone: u.phone,
          roleName: session.roleName === "admin" ? "admin" : u.roleName
        };
      }
      if (session.userId === 0 && session.roleName === "admin") {
        return {
          id: 0,
          uid: "admin-console",
          email: session.email,
          name: "Restaurant Admin",
          phone: null,
          roleName: "admin"
        };
      }
    } catch (err) {
      console.error("Session user lookup error:", err);
    }
    return null;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email) return null;
    return await upsertFirebaseUser(decoded.uid, decoded.email, decoded.name);
  } catch {
    return null;
  }
}
var optionalAuth = async (req, _res, next) => {
  try {
    const user = await resolveAuthFromHeader(req.headers.authorization);
    if (user) req.authUser = user;
  } catch {
  }
  next();
};
var requireAuth = async (req, res, next) => {
  const user = await resolveAuthFromHeader(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized: Sign in required." });
  }
  req.authUser = user;
  next();
};
var requireAdmin = async (req, res, next) => {
  const user = await resolveAuthFromHeader(req.headers.authorization);
  if (!user) {
    return res.status(401).json({ error: "Unauthorized: Admin sign in required." });
  }
  if (user.roleName !== "admin") {
    return res.status(403).json({ error: "Forbidden: Administrator permissions required." });
  }
  req.authUser = user;
  next();
};

// src/utils/restaurantLogic.ts
var ORDER_STATUS_FLOW = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered"
];
function formatINR(amount) {
  return `\u20B9${Math.round(amount).toLocaleString("en-IN")}`;
}
function calculateCustomizationPrice(basePrice, customizationGroups, selected = {}) {
  let total = basePrice;
  for (const group of customizationGroups) {
    const chosenLabel = selected[group.name];
    if (!chosenLabel) continue;
    const matched = group.options.find((o) => o.label === chosenLabel);
    if (matched) {
      total += matched.priceDelta;
    }
  }
  return Math.max(0, Math.round(total));
}
function calculateCouponDiscount(subtotal, coupon, now = /* @__PURE__ */ new Date()) {
  if (!coupon) {
    return { valid: true, discountAmount: 0 };
  }
  if (!coupon.isActive) {
    return { valid: false, discountAmount: 0, reason: "Coupon is no longer active." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now.getTime()) {
    return { valid: false, discountAmount: 0, reason: "Coupon has expired." };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimum order of ${formatINR(coupon.minOrderAmount)} required.`
    };
  }
  let discount = 0;
  if (coupon.discountType === "percentage") {
    discount = Math.round(subtotal * coupon.discountValue / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = Math.round(coupon.discountValue);
  }
  discount = Math.min(discount, subtotal);
  return { valid: true, discountAmount: Math.max(0, discount) };
}
function calculateOrderTotals(lines, options = {}) {
  const taxRatePercent = options.taxRatePercent ?? 5;
  const baseDeliveryFee = options.deliveryFee ?? 60;
  const freeDeliveryThreshold = options.freeDeliveryThreshold ?? 999;
  const subtotal = lines.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    const price = Math.max(0, item.unitPrice);
    return sum + price * qty;
  }, 0);
  const couponResult = calculateCouponDiscount(subtotal, options.coupon ?? null, options.now);
  const discountAmount = couponResult.valid ? couponResult.discountAmount : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * taxRatePercent / 100);
  const qualifiesFreeDelivery = subtotal === 0 || subtotal >= freeDeliveryThreshold;
  const deliveryFee = qualifiesFreeDelivery ? 0 : baseDeliveryFee;
  const freeDeliveryRemaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const totalAmount = taxableAmount + taxAmount + deliveryFee;
  return {
    subtotal,
    discountAmount,
    taxAmount,
    deliveryFee,
    totalAmount,
    freeDeliveryRemaining
  };
}
function canCustomerCancelOrder(status) {
  return status === "Pending" || status === "Confirmed";
}
function isValidOrderStatus(status) {
  return status === "Cancelled" || ORDER_STATUS_FLOW.includes(status);
}
function parseTimeToMinutes(timeStr) {
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}
function findAvailableTable(tables2, existingReservations, date, time, partySize, preferredZone) {
  const targetMins = parseTimeToMinutes(time);
  if (targetMins < 0 || partySize < 1) return null;
  const activeConflicts = /* @__PURE__ */ new Set();
  for (const res of existingReservations) {
    if (res.tableId == null) continue;
    if (res.reservationDate !== date) continue;
    if (res.status === "Cancelled" || res.status === "Rejected" || res.status === "Completed") {
      continue;
    }
    const existingMins = parseTimeToMinutes(res.reservationTime);
    if (Math.abs(existingMins - targetMins) < 90) {
      activeConflicts.add(res.tableId);
    }
  }
  const eligible = tables2.filter((t) => t.isActive && t.capacity >= partySize && !activeConflicts.has(t.id)).sort((a, b) => {
    const aPref = preferredZone && a.zone === preferredZone ? 0 : 1;
    const bPref = preferredZone && b.zone === preferredZone ? 0 : 1;
    if (aPref !== bPref) return aPref - bPref;
    return a.capacity - b.capacity;
  });
  return eligible[0] ?? null;
}
function slugify(text2) {
  return text2.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

// server.ts
var app = express();
app.use(express.json({ limit: "6mb" }));
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    databaseConfigured: hasExternalPostgresConfig || !process.env.VERCEL,
    runtime: process.env.VERCEL ? "vercel" : "local"
  });
});
app.use("/api", async (_req, res, next) => {
  try {
    await ensureSeeded();
    next();
  } catch (err) {
    console.error("Database initialization error:", err);
    res.status(503).json({
      error: err instanceof Error && err.message.includes("DATABASE_URL") ? err.message : "Database is initializing. Please retry shortly."
    });
  }
});
async function getSettingsRow() {
  const rows = await db.select().from(restaurantSettings).limit(1);
  return rows[0] ?? null;
}
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body ?? {};
    if (typeof name !== "string" || name.trim().length < 2 || typeof email !== "string" || !email.includes("@") || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({
        error: "Please enter a valid name, email address, and password (minimum 6 characters)."
      });
    }
    const cleanEmail = email.toLowerCase().trim();
    const existing = await db.select({ id: users.id }).from(users).where(eq2(users.email, cleanEmail)).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    const customerRole = await db.select().from(roles).where(eq2(roles.name, "customer")).limit(1);
    const passwordHash = hashPassword(password);
    const [created] = await db.insert(users).values({
      uid: `local_${crypto3.randomUUID()}`,
      email: cleanEmail,
      name: name.trim(),
      phone: typeof phone === "string" ? phone.trim() : null,
      passwordHash,
      roleId: customerRole[0]?.id ?? null,
      roleName: "customer"
    }).returning();
    const token = signSessionToken({
      userId: created.id,
      email: created.email,
      roleName: created.roleName
    });
    res.status(201).json({
      token,
      user: {
        id: created.id,
        email: created.email,
        name: created.name,
        phone: created.phone,
        roleName: created.roleName
      }
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Unable to create account right now." });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const cleanEmail = email.toLowerCase().trim();
    const rows = await db.select().from(users).where(eq2(users.email, cleanEmail)).limit(1);
    const user = rows[0];
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      roleName: user.roleName
    });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        roleName: user.roleName
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Unable to sign in right now." });
  }
});
app.post("/api/auth/firebase", async (req, res) => {
  try {
    const { idToken } = req.body ?? {};
    if (typeof idToken !== "string" || !idToken) {
      return res.status(400).json({ error: "Missing Firebase ID token." });
    }
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (!decoded.email) {
      return res.status(400).json({ error: "Google account must provide an email address." });
    }
    const user = await upsertFirebaseUser(decoded.uid, decoded.email, decoded.name);
    res.json({ user });
  } catch (err) {
    console.error("Firebase auth sync error:", err);
    res.status(401).json({ error: "Invalid or expired Google sign-in token." });
  }
});
app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body ?? {};
    if (typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email address required." });
    }
    const cleanEmail = email.toLowerCase().trim();
    const rows = await db.select().from(users).where(eq2(users.email, cleanEmail)).limit(1);
    if (rows.length > 0 && rows[0].passwordHash) {
      const resetToken = crypto3.randomBytes(16).toString("hex").slice(0, 8).toUpperCase();
      const resetExpiresAt = new Date(Date.now() + 1e3 * 60 * 30);
      await db.update(users).set({ resetToken, resetExpiresAt }).where(eq2(users.id, rows[0].id));
      return res.json({
        message: "Password reset code generated. Enter it below to set a new password.",
        demoResetCode: process.env.NODE_ENV !== "production" ? resetToken : void 0
      });
    }
    res.json({
      message: "If an email-password account exists for that address, a reset code has been issued."
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Could not process password reset request." });
  }
});
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body ?? {};
    if (typeof email !== "string" || typeof resetCode !== "string" || typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({ error: "Email, reset code, and new password (6+ chars) are required." });
    }
    const cleanEmail = email.toLowerCase().trim();
    const rows = await db.select().from(users).where(eq2(users.email, cleanEmail)).limit(1);
    const user = rows[0];
    if (!user || !user.resetToken || !user.resetExpiresAt || user.resetToken !== resetCode.trim().toUpperCase() || new Date(user.resetExpiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: "Invalid or expired password reset code." });
    }
    await db.update(users).set({
      passwordHash: hashPassword(newPassword),
      resetToken: null,
      resetExpiresAt: null
    }).where(eq2(users.id, user.id));
    res.json({ message: "Password updated successfully. You may now sign in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: "Failed to reset password." });
  }
});
app.get("/api/auth/me", requireAuth, async (req, res) => {
  res.json({ user: req.authUser });
});
app.get("/api/auth/admin-status", optionalAuth, async (req, res) => {
  try {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const settings = await getSettingsRow();
    const hasClaimedHash = Boolean(settings?.adminCredentialHash);
    res.json({
      isAdmin: req.authUser?.roleName === "admin",
      requiresFirstRunClaim: !envPasscode && !hasClaimedHash,
      hasEnvPasscode: Boolean(envPasscode)
    });
  } catch (err) {
    console.error("Admin status error:", err);
    res.status(500).json({ error: "Failed to check admin console status." });
  }
});
app.post("/api/auth/admin-claim", async (req, res) => {
  try {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== "string" || passcode.trim().length < 6) {
      return res.status(400).json({ error: "Choose an admin passcode of at least 6 characters." });
    }
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(409).json({ error: "Admin passcode is managed via environment configuration." });
    }
    const settings = await getSettingsRow();
    if (!settings) {
      return res.status(500).json({ error: "Settings not initialized." });
    }
    if (settings.adminCredentialHash) {
      return res.status(409).json({ error: "Admin access has already been claimed." });
    }
    const hash = hashPassword(passcode.trim());
    const updated = await db.update(restaurantSettings).set({ adminCredentialHash: hash, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq2(restaurantSettings.id, settings.id), sql2`${restaurantSettings.adminCredentialHash} IS NULL`)).returning();
    if (updated.length === 0) {
      return res.status(409).json({ error: "Admin access was already claimed." });
    }
    const token = signSessionToken({
      userId: 0,
      email: "admin@saffronandember.in",
      roleName: "admin"
    });
    res.status(201).json({
      token,
      user: {
        id: 0,
        email: "admin@saffronandember.in",
        name: "Restaurant Admin",
        phone: null,
        roleName: "admin"
      }
    });
  } catch (err) {
    console.error("Admin claim error:", err);
    res.status(500).json({ error: "Failed to claim admin console." });
  }
});
app.post("/api/auth/admin-login", async (req, res) => {
  try {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== "string" || !passcode.trim()) {
      return res.status(400).json({ error: "Passcode is required." });
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;
    if (envPasscode) {
      const a = Buffer.from(passcode.trim());
      const b = Buffer.from(envPasscode);
      valid = a.length === b.length && crypto3.timingSafeEqual(a, b);
    } else {
      const settings = await getSettingsRow();
      if (settings?.adminCredentialHash) {
        valid = verifyPassword(passcode.trim(), settings.adminCredentialHash);
      }
    }
    if (!valid) {
      return res.status(401).json({ error: "Incorrect administrator passcode." });
    }
    const token = signSessionToken({
      userId: 0,
      email: "admin@saffronandember.in",
      roleName: "admin"
    });
    res.json({
      token,
      user: {
        id: 0,
        email: "admin@saffronandember.in",
        name: "Restaurant Admin",
        phone: null,
        roleName: "admin"
      }
    });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ error: "Admin authentication failed." });
  }
});
app.get("/api/cuisines", async (_req, res) => {
  try {
    const list = await db.select().from(cuisines).where(eq2(cuisines.isActive, true)).orderBy(cuisines.sortOrder);
    res.json(list);
  } catch (err) {
    console.error("Fetch cuisines error:", err);
    res.status(500).json({ error: "Failed to load cuisines." });
  }
});
app.get("/api/categories", async (_req, res) => {
  try {
    const list = await db.select().from(foodCategories).where(eq2(foodCategories.isActive, true)).orderBy(foodCategories.sortOrder);
    res.json(list);
  } catch (err) {
    console.error("Fetch categories error:", err);
    res.status(500).json({ error: "Failed to load categories." });
  }
});
app.get("/api/menu", optionalAuth, async (req, res) => {
  try {
    const {
      category,
      cuisine,
      region,
      diet,
      spice,
      search,
      sort,
      popular,
      recommended,
      offers,
      combos,
      includeUnavailable
    } = req.query;
    const allCuisines = await db.select().from(cuisines);
    const allCategories = await db.select().from(foodCategories);
    const cuisineById = Object.fromEntries(allCuisines.map((c) => [c.id, c]));
    const categoryById = Object.fromEntries(allCategories.map((c) => [c.id, c]));
    const showAll = includeUnavailable === "true" && req.authUser?.roleName === "admin";
    const rows = showAll ? await db.select().from(foodItems).orderBy(desc(foodItems.isPopular), foodItems.id) : await db.select().from(foodItems).where(eq2(foodItems.isAvailable, true)).orderBy(desc(foodItems.isPopular), foodItems.id);
    let items = rows.map((item) => ({
      ...item,
      cuisineName: cuisineById[item.cuisineId]?.name ?? "Global",
      cuisineSlug: cuisineById[item.cuisineId]?.slug ?? "global",
      regionGroup: cuisineById[item.cuisineId]?.regionGroup ?? "International",
      categoryName: categoryById[item.categoryId]?.name ?? "Main Course",
      categorySlug: categoryById[item.categoryId]?.slug ?? "main-course"
    }));
    if (typeof category === "string" && category && category !== "all") {
      if (category === "vegetarian") {
        items = items.filter((i) => i.isVeg);
      } else if (category === "non-vegetarian") {
        items = items.filter((i) => !i.isVeg);
      } else {
        items = items.filter((i) => i.categorySlug === category || String(i.categoryId) === category);
      }
    }
    if (typeof cuisine === "string" && cuisine && cuisine !== "all") {
      items = items.filter((i) => i.cuisineSlug === cuisine || String(i.cuisineId) === cuisine);
    }
    if (typeof region === "string" && region && region !== "all") {
      items = items.filter((i) => i.regionGroup.toLowerCase() === region.toLowerCase());
    }
    if (diet === "veg") {
      items = items.filter((i) => i.isVeg);
    } else if (diet === "non-veg") {
      items = items.filter((i) => !i.isVeg);
    }
    if (typeof spice === "string" && spice && spice !== "all") {
      items = items.filter((i) => i.spiceLevel.toLowerCase() === spice.toLowerCase());
    }
    if (popular === "true") items = items.filter((i) => i.isPopular);
    if (recommended === "true") items = items.filter((i) => i.isRecommended);
    if (offers === "true") items = items.filter((i) => i.isSpecialOffer);
    if (combos === "true") items = items.filter((i) => i.isCombo);
    if (typeof search === "string" && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.cuisineName.toLowerCase().includes(q) || i.categoryName.toLowerCase().includes(q)
      );
    }
    if (sort === "price-asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      items.sort((a, b) => b.rating - a.rating);
    }
    res.json(items);
  } catch (err) {
    console.error("Fetch menu error:", err);
    res.status(500).json({ error: "Failed to load menu items." });
  }
});
app.get("/api/menu/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const rows = await db.select().from(foodItems).where(eq2(foodItems.slug, slug)).limit(1);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Dish not found." });
    }
    const item = rows[0];
    const [cuisineRow] = await db.select().from(cuisines).where(eq2(cuisines.id, item.cuisineId)).limit(1);
    const [categoryRow] = await db.select().from(foodCategories).where(eq2(foodCategories.id, item.categoryId)).limit(1);
    const itemReviews = await db.select().from(reviews).where(and(eq2(reviews.foodItemId, item.id), eq2(reviews.status, "approved"))).orderBy(desc(reviews.createdAt));
    const relatedRows = await db.select().from(foodItems).where(
      and(
        eq2(foodItems.isAvailable, true),
        or(eq2(foodItems.cuisineId, item.cuisineId), eq2(foodItems.categoryId, item.categoryId))
      )
    ).limit(6);
    const related = relatedRows.filter((r) => r.id !== item.id).slice(0, 4);
    res.json({
      item: {
        ...item,
        cuisineName: cuisineRow?.name ?? "Global",
        cuisineSlug: cuisineRow?.slug ?? "global",
        regionGroup: cuisineRow?.regionGroup ?? "International",
        categoryName: categoryRow?.name ?? "Main Course",
        categorySlug: categoryRow?.slug ?? "main-course"
      },
      reviews: itemReviews,
      related
    });
  } catch (err) {
    console.error("Fetch dish details error:", err);
    res.status(500).json({ error: "Failed to load dish details." });
  }
});
function getCartSessionKey(req) {
  const headerKey = req.headers["x-cart-session"];
  if (typeof headerKey === "string" && headerKey.trim().length >= 8) {
    return headerKey.trim().slice(0, 80);
  }
  return "default-guest";
}
app.get("/api/cart", optionalAuth, async (req, res) => {
  try {
    const sessionKey = getCartSessionKey(req);
    const whereClause = req.authUser && req.authUser.id > 0 ? or(eq2(cartItems.userId, req.authUser.id), eq2(cartItems.sessionKey, sessionKey)) : eq2(cartItems.sessionKey, sessionKey);
    const rows = await db.select().from(cartItems).where(whereClause).orderBy(cartItems.id);
    if (rows.length === 0) {
      return res.json({ items: [] });
    }
    const foodIds = [...new Set(rows.map((r) => r.foodItemId))];
    const foods = await db.select().from(foodItems).where(inArray(foodItems.id, foodIds));
    const foodMap = Object.fromEntries(foods.map((f) => [f.id, f]));
    const enriched = rows.filter((r) => foodMap[r.foodItemId]).map((r) => {
      const f = foodMap[r.foodItemId];
      const unitPrice = calculateCustomizationPrice(
        f.price,
        f.customizations ?? [],
        r.selectedCustomization ?? {}
      );
      return {
        id: r.id,
        foodItemId: f.id,
        slug: f.slug,
        name: f.name,
        imageUrl: f.imageUrl,
        isVeg: f.isVeg,
        quantity: r.quantity,
        selectedCustomization: r.selectedCustomization ?? {},
        availableCustomizations: f.customizations ?? [],
        unitPrice,
        lineTotal: unitPrice * r.quantity
      };
    });
    res.json({ items: enriched });
  } catch (err) {
    console.error("Fetch cart error:", err);
    res.status(500).json({ error: "Failed to load shopping cart." });
  }
});
app.post("/api/cart", optionalAuth, async (req, res) => {
  try {
    const { foodItemId, quantity = 1, selectedCustomization = {} } = req.body ?? {};
    if (typeof foodItemId !== "number" || quantity < 1 || quantity > 50) {
      return res.status(400).json({ error: "Valid food item and quantity (1-50) required." });
    }
    const [food] = await db.select().from(foodItems).where(and(eq2(foodItems.id, foodItemId), eq2(foodItems.isAvailable, true))).limit(1);
    if (!food) {
      return res.status(404).json({ error: "This dish is currently unavailable." });
    }
    const sessionKey = getCartSessionKey(req);
    const userId = req.authUser && req.authUser.id > 0 ? req.authUser.id : null;
    const unitPrice = calculateCustomizationPrice(
      food.price,
      food.customizations ?? [],
      selectedCustomization ?? {}
    );
    const existingRows = await db.select().from(cartItems).where(
      and(
        eq2(cartItems.sessionKey, sessionKey),
        eq2(cartItems.foodItemId, food.id)
      )
    );
    const serializedCustom = JSON.stringify(selectedCustomization ?? {});
    const matching = existingRows.find(
      (r) => JSON.stringify(r.selectedCustomization ?? {}) === serializedCustom
    );
    if (matching) {
      const [updated] = await db.update(cartItems).set({
        quantity: Math.min(50, matching.quantity + Math.floor(quantity)),
        unitPrice,
        userId: userId ?? matching.userId
      }).where(eq2(cartItems.id, matching.id)).returning();
      return res.json({ item: updated });
    }
    const [inserted] = await db.insert(cartItems).values({
      userId,
      sessionKey,
      foodItemId: food.id,
      quantity: Math.floor(quantity),
      selectedCustomization: selectedCustomization ?? {},
      unitPrice
    }).returning();
    res.status(201).json({ item: inserted });
  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({ error: "Failed to add item to cart." });
  }
});
app.patch("/api/cart/:id", optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { quantity, selectedCustomization } = req.body ?? {};
    const sessionKey = getCartSessionKey(req);
    const [existing] = await db.select().from(cartItems).where(eq2(cartItems.id, id)).limit(1);
    if (!existing) {
      return res.status(404).json({ error: "Cart item not found." });
    }
    if (existing.sessionKey !== sessionKey && (!req.authUser || existing.userId !== req.authUser.id)) {
      return res.status(403).json({ error: "Forbidden." });
    }
    if (typeof quantity === "number" && quantity <= 0) {
      await db.delete(cartItems).where(eq2(cartItems.id, id));
      return res.json({ deleted: true });
    }
    const [food] = await db.select().from(foodItems).where(eq2(foodItems.id, existing.foodItemId)).limit(1);
    const nextCustom = selectedCustomization ?? existing.selectedCustomization ?? {};
    const nextPrice = food ? calculateCustomizationPrice(food.price, food.customizations ?? [], nextCustom) : existing.unitPrice;
    const [updated] = await db.update(cartItems).set({
      quantity: typeof quantity === "number" ? Math.min(50, Math.floor(quantity)) : existing.quantity,
      selectedCustomization: nextCustom,
      unitPrice: nextPrice
    }).where(eq2(cartItems.id, id)).returning();
    res.json({ item: updated });
  } catch (err) {
    console.error("Update cart error:", err);
    res.status(500).json({ error: "Failed to update cart item." });
  }
});
app.delete("/api/cart/:id", optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const sessionKey = getCartSessionKey(req);
    const [existing] = await db.select().from(cartItems).where(eq2(cartItems.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Cart item not found." });
    if (existing.sessionKey !== sessionKey && (!req.authUser || existing.userId !== req.authUser.id)) {
      return res.status(403).json({ error: "Forbidden." });
    }
    await db.delete(cartItems).where(eq2(cartItems.id, id));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete cart item error:", err);
    res.status(500).json({ error: "Failed to remove item." });
  }
});
app.delete("/api/cart", optionalAuth, async (req, res) => {
  try {
    const sessionKey = getCartSessionKey(req);
    await db.delete(cartItems).where(eq2(cartItems.sessionKey, sessionKey));
    if (req.authUser && req.authUser.id > 0) {
      await db.delete(cartItems).where(eq2(cartItems.userId, req.authUser.id));
    }
    res.json({ cleared: true });
  } catch (err) {
    console.error("Clear cart error:", err);
    res.status(500).json({ error: "Failed to clear cart." });
  }
});
app.get("/api/coupons", async (_req, res) => {
  try {
    const list = await db.select({
      id: coupons.id,
      code: coupons.code,
      description: coupons.description,
      discountType: coupons.discountType,
      discountValue: coupons.discountValue,
      minOrderAmount: coupons.minOrderAmount,
      maxDiscount: coupons.maxDiscount
    }).from(coupons).where(eq2(coupons.isActive, true));
    res.json(list);
  } catch (err) {
    console.error("Fetch coupons error:", err);
    res.status(500).json({ error: "Failed to load offers." });
  }
});
app.post("/api/coupons/validate", async (req, res) => {
  try {
    const { code, subtotal } = req.body ?? {};
    if (typeof code !== "string" || typeof subtotal !== "number") {
      return res.status(400).json({ error: "Coupon code and subtotal are required." });
    }
    const [coupon] = await db.select().from(coupons).where(eq2(coupons.code, code.trim().toUpperCase())).limit(1);
    if (!coupon) {
      return res.status(404).json({ valid: false, reason: "Invalid coupon code." });
    }
    const result = calculateCouponDiscount(subtotal, coupon);
    if (!result.valid) {
      return res.status(400).json(result);
    }
    res.json({
      valid: true,
      discountAmount: result.discountAmount,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      }
    });
  } catch (err) {
    console.error("Validate coupon error:", err);
    res.status(500).json({ error: "Failed to validate coupon." });
  }
});
app.post("/api/orders", optionalAuth, async (req, res) => {
  try {
    const {
      items,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      couponCode,
      paymentMethod,
      specialInstructions
    } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty." });
    }
    if (typeof customerName !== "string" || customerName.trim().length < 2 || typeof customerEmail !== "string" || !customerEmail.includes("@") || typeof customerPhone !== "string" || customerPhone.trim().length < 7) {
      return res.status(400).json({ error: "Valid contact name, email, and phone are required." });
    }
    if (!deliveryAddress || typeof deliveryAddress.street !== "string" || !deliveryAddress.street.trim() || typeof deliveryAddress.city !== "string" || !deliveryAddress.city.trim() || typeof deliveryAddress.postalCode !== "string" || !deliveryAddress.postalCode.trim()) {
      return res.status(400).json({ error: "Complete delivery street, city, and postal code are required." });
    }
    if (paymentMethod !== "razorpay" && paymentMethod !== "cod") {
      return res.status(400).json({ error: "Select either Razorpay or Cash on Delivery." });
    }
    const itemIds = [...new Set(items.map((i) => Number(i.foodItemId)))];
    const dbFoods = await db.select().from(foodItems).where(and(inArray(foodItems.id, itemIds), eq2(foodItems.isAvailable, true)));
    const foodMap = Object.fromEntries(dbFoods.map((f) => [f.id, f]));
    const verifiedLines = [];
    for (const reqItem of items) {
      const food = foodMap[Number(reqItem.foodItemId)];
      const qty = Math.floor(Number(reqItem.quantity));
      if (!food || Number.isNaN(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ error: "One or more items in your cart are unavailable." });
      }
      const selected = reqItem.selectedCustomization && typeof reqItem.selectedCustomization === "object" ? reqItem.selectedCustomization : {};
      const unitPrice = calculateCustomizationPrice(food.price, food.customizations ?? [], selected);
      verifiedLines.push({
        foodItemId: food.id,
        foodName: food.name,
        foodImage: food.imageUrl,
        quantity: qty,
        unitPrice,
        totalPrice: unitPrice * qty,
        customizations: selected
      });
    }
    let appliedCoupon = null;
    if (typeof couponCode === "string" && couponCode.trim()) {
      const [found] = await db.select().from(coupons).where(eq2(coupons.code, couponCode.trim().toUpperCase())).limit(1);
      if (found) {
        appliedCoupon = found;
      }
    }
    const settings = await getSettingsRow();
    const totals = calculateOrderTotals(
      verifiedLines.map((l) => ({ unitPrice: l.unitPrice, quantity: l.quantity })),
      {
        coupon: appliedCoupon,
        taxRatePercent: settings?.taxRatePercent ?? 5,
        deliveryFee: settings?.deliveryFee ?? 60,
        freeDeliveryThreshold: settings?.freeDeliveryThreshold ?? 999
      }
    );
    const orderNumber = `SE-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const userId = req.authUser && req.authUser.id > 0 ? req.authUser.id : null;
    const [createdOrder] = await db.insert(orders).values({
      orderNumber,
      userId,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim().toLowerCase(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: {
        recipientName: deliveryAddress.recipientName || customerName.trim(),
        phone: deliveryAddress.phone || customerPhone.trim(),
        street: deliveryAddress.street.trim(),
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state?.trim() || "Telangana",
        postalCode: deliveryAddress.postalCode.trim()
      },
      status: paymentMethod === "cod" ? "Confirmed" : "Pending",
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxAmount: totals.taxAmount,
      deliveryFee: totals.deliveryFee,
      totalAmount: totals.totalAmount,
      couponCode: appliedCoupon && totals.discountAmount > 0 ? appliedCoupon.code : null,
      paymentMethod,
      paymentStatus: "pending",
      specialInstructions: typeof specialInstructions === "string" ? specialInstructions.trim() : null,
      estimatedDeliveryMins: 35
    }).returning();
    await db.insert(orderItems).values(
      verifiedLines.map((l) => ({
        orderId: createdOrder.id,
        foodItemId: l.foodItemId,
        foodName: l.foodName,
        foodImage: l.foodImage,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        totalPrice: l.totalPrice,
        customizations: l.customizations
      }))
    );
    const sessionKey = getCartSessionKey(req);
    if (paymentMethod === "cod") {
      await db.insert(payments).values({
        orderId: createdOrder.id,
        userId,
        gateway: "cod",
        amount: totals.totalAmount,
        currency: "INR",
        status: "cod_pending",
        mode: "live"
      });
      await db.delete(cartItems).where(eq2(cartItems.sessionKey, sessionKey));
      if (userId) await db.delete(cartItems).where(eq2(cartItems.userId, userId));
      return res.status(201).json({
        order: createdOrder,
        items: verifiedLines,
        paymentRequired: false,
        emailConfirmation: {
          sentTo: createdOrder.customerEmail,
          subject: `Order Confirmed: ${createdOrder.orderNumber}`
        }
      });
    }
    const rzpKeyId = process.env.RAZORPAY_KEY_ID?.trim();
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (rzpKeyId && rzpKeySecret) {
      const authBasic = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authBasic}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: totals.totalAmount * 100,
          // paise
          currency: "INR",
          receipt: createdOrder.orderNumber
        })
      });
      if (!rzpRes.ok) {
        const errBody = await rzpRes.text();
        console.error("Razorpay order creation failed:", errBody);
        return res.status(502).json({ error: "Unable to initialize Razorpay payment gateway." });
      }
      const rzpOrder = await rzpRes.json();
      await db.insert(payments).values({
        orderId: createdOrder.id,
        userId,
        gateway: "razorpay",
        gatewayOrderId: rzpOrder.id,
        amount: totals.totalAmount,
        currency: "INR",
        status: "created",
        mode: "live"
      });
      return res.status(201).json({
        order: createdOrder,
        items: verifiedLines,
        paymentRequired: true,
        razorpay: {
          isDemoMode: false,
          keyId: rzpKeyId,
          orderId: rzpOrder.id,
          amountPaise: rzpOrder.amount,
          currency: rzpOrder.currency
        }
      });
    }
    const demoRzpOrderId = `order_demo_${crypto3.randomBytes(6).toString("hex")}`;
    await db.insert(payments).values({
      orderId: createdOrder.id,
      userId,
      gateway: "razorpay",
      gatewayOrderId: demoRzpOrderId,
      amount: totals.totalAmount,
      currency: "INR",
      status: "created",
      mode: "demo"
    });
    res.status(201).json({
      order: createdOrder,
      items: verifiedLines,
      paymentRequired: true,
      razorpay: {
        isDemoMode: true,
        keyId: "rzp_demo_mode",
        orderId: demoRzpOrderId,
        amountPaise: totals.totalAmount * 100,
        currency: "INR"
      }
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: "Unable to place order right now." });
  }
});
app.post("/api/payments/razorpay/verify", optionalAuth, async (req, res) => {
  try {
    const {
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      demoSuccess
    } = req.body ?? {};
    if (typeof orderId !== "number") {
      return res.status(400).json({ error: "Order ID is required." });
    }
    const [payment] = await db.select().from(payments).where(eq2(payments.orderId, orderId)).limit(1);
    if (!payment) {
      return res.status(404).json({ error: "Payment record not found." });
    }
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (payment.mode === "live" && rzpKeySecret) {
      if (typeof razorpayOrderId !== "string" || typeof razorpayPaymentId !== "string" || typeof razorpaySignature !== "string" || !verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, rzpKeySecret)) {
        await db.update(payments).set({ status: "failed" }).where(eq2(payments.id, payment.id));
        await db.update(orders).set({ paymentStatus: "failed" }).where(eq2(orders.id, orderId));
        return res.status(400).json({ error: "Payment signature verification failed." });
      }
    } else if (!demoSuccess) {
      await db.update(payments).set({ status: "failed" }).where(eq2(payments.id, payment.id));
      await db.update(orders).set({ paymentStatus: "failed" }).where(eq2(orders.id, orderId));
      return res.status(400).json({ error: "Demo payment was cancelled." });
    }
    const finalPaymentId = typeof razorpayPaymentId === "string" && razorpayPaymentId ? razorpayPaymentId : `pay_demo_${crypto3.randomBytes(6).toString("hex")}`;
    await db.update(payments).set({
      gatewayPaymentId: finalPaymentId,
      gatewaySignature: typeof razorpaySignature === "string" ? razorpaySignature : "demo_verified",
      status: "captured"
    }).where(eq2(payments.id, payment.id));
    const [updatedOrder] = await db.update(orders).set({
      paymentStatus: "paid",
      status: "Confirmed",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(orders.id, orderId)).returning();
    const sessionKey = getCartSessionKey(req);
    await db.delete(cartItems).where(eq2(cartItems.sessionKey, sessionKey));
    if (req.authUser && req.authUser.id > 0) {
      await db.delete(cartItems).where(eq2(cartItems.userId, req.authUser.id));
    }
    res.json({
      verified: true,
      mode: payment.mode,
      order: updatedOrder,
      emailConfirmation: {
        sentTo: updatedOrder.customerEmail,
        subject: `Order Confirmed: ${updatedOrder.orderNumber}`
      }
    });
  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({ error: "Payment verification failed." });
  }
});
app.get("/api/orders/track/:orderNumber", async (req, res) => {
  try {
    const orderNumber = req.params.orderNumber.trim().toUpperCase();
    const [order] = await db.select().from(orders).where(eq2(orders.orderNumber, orderNumber)).limit(1);
    if (!order) {
      return res.status(404).json({ error: "Order number not found." });
    }
    const items = await db.select().from(orderItems).where(eq2(orderItems.orderId, order.id));
    const [payment] = await db.select({
      gateway: payments.gateway,
      status: payments.status,
      mode: payments.mode,
      gatewayPaymentId: payments.gatewayPaymentId
    }).from(payments).where(eq2(payments.orderId, order.id)).limit(1);
    res.json({ order, items, payment: payment ?? null });
  } catch (err) {
    console.error("Track order error:", err);
    res.status(500).json({ error: "Unable to track order." });
  }
});
app.get("/api/orders/my", requireAuth, async (req, res) => {
  try {
    const userOrders = await db.select().from(orders).where(
      or(
        eq2(orders.userId, req.authUser.id),
        eq2(orders.customerEmail, req.authUser.email.toLowerCase())
      )
    ).orderBy(desc(orders.createdAt));
    const orderIds = userOrders.map((o) => o.id);
    const items = orderIds.length > 0 ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)) : [];
    const itemsByOrder = /* @__PURE__ */ new Map();
    for (const item of items) {
      const list = itemsByOrder.get(item.orderId) ?? [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }
    res.json(
      userOrders.map((o) => ({
        ...o,
        items: itemsByOrder.get(o.id) ?? []
      }))
    );
  } catch (err) {
    console.error("Fetch my orders error:", err);
    res.status(500).json({ error: "Failed to load order history." });
  }
});
app.post("/api/orders/:id/cancel", optionalAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [order] = await db.select().from(orders).where(eq2(orders.id, id)).limit(1);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    const isOwner = req.authUser && (req.authUser.roleName === "admin" || order.userId === req.authUser.id || order.customerEmail.toLowerCase() === req.authUser.email.toLowerCase());
    const emailConfirm = typeof req.body?.email === "string" && req.body.email.trim().toLowerCase() === order.customerEmail.toLowerCase();
    if (!isOwner && !emailConfirm) {
      return res.status(403).json({ error: "You are not authorized to cancel this order." });
    }
    if (!canCustomerCancelOrder(order.status)) {
      return res.status(400).json({
        error: `Cannot cancel an order once it is "${order.status}". Please contact restaurant support.`
      });
    }
    const [updated] = await db.update(orders).set({
      status: "Cancelled",
      paymentStatus: order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(orders.id, id)).returning();
    if (order.paymentStatus === "paid") {
      await db.update(payments).set({ refundStatus: "initiated", status: "refunded" }).where(eq2(payments.orderId, id));
    }
    res.json({ order: updated });
  } catch (err) {
    console.error("Cancel order error:", err);
    res.status(500).json({ error: "Failed to cancel order." });
  }
});
app.get("/api/reservations/availability", async (req, res) => {
  try {
    const { date, time, guests, zone } = req.query;
    if (typeof date !== "string" || typeof time !== "string") {
      return res.status(400).json({ error: "Date and time are required." });
    }
    const partySize = Math.max(1, Number(guests || 2));
    const allTables = await db.select().from(tables);
    const dayReservations = await db.select().from(reservations).where(eq2(reservations.reservationDate, date));
    const match = findAvailableTable(
      allTables,
      dayReservations,
      date,
      time,
      partySize,
      typeof zone === "string" ? zone : void 0
    );
    const availableZones = [...new Set(
      allTables.filter(
        (t) => findAvailableTable([t], dayReservations, date, time, partySize) !== null
      ).map((t) => t.zone)
    )];
    res.json({
      available: Boolean(match),
      suggestedTable: match ? { tableNumber: match.tableNumber, zone: match.zone, capacity: match.capacity } : null,
      availableZones
    });
  } catch (err) {
    console.error("Availability check error:", err);
    res.status(500).json({ error: "Unable to check table availability." });
  }
});
app.post("/api/reservations", optionalAuth, async (req, res) => {
  try {
    const {
      guestName,
      guestEmail,
      guestPhone,
      reservationDate,
      reservationTime,
      partySize,
      seatingPreference = "Main Dining",
      specialRequests
    } = req.body ?? {};
    const guests = Math.floor(Number(partySize));
    if (typeof guestName !== "string" || guestName.trim().length < 2 || typeof guestEmail !== "string" || !guestEmail.includes("@") || typeof guestPhone !== "string" || guestPhone.trim().length < 7 || typeof reservationDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(reservationDate) || typeof reservationTime !== "string" || !/^\d{2}:\d{2}$/.test(reservationTime) || Number.isNaN(guests) || guests < 1 || guests > 12) {
      return res.status(400).json({
        error: "Please enter valid guest details, date, time, and party size (1-12 guests)."
      });
    }
    const allTables = await db.select().from(tables);
    const dayReservations = await db.select().from(reservations).where(eq2(reservations.reservationDate, reservationDate));
    const assignedTable = findAvailableTable(
      allTables,
      dayReservations,
      reservationDate,
      reservationTime,
      guests,
      seatingPreference
    );
    if (!assignedTable) {
      return res.status(409).json({
        error: "No tables are available for that time slot and party size. Please select another time."
      });
    }
    const bookingCode = `RES-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const userId = req.authUser && req.authUser.id > 0 ? req.authUser.id : null;
    const [created] = await db.insert(reservations).values({
      bookingCode,
      userId,
      tableId: assignedTable.id,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim().toLowerCase(),
      guestPhone: guestPhone.trim(),
      reservationDate,
      reservationTime,
      partySize: guests,
      seatingPreference: assignedTable.zone,
      specialRequests: typeof specialRequests === "string" ? specialRequests.trim() : null,
      status: "Confirmed"
    }).returning();
    res.status(201).json({
      reservation: created,
      table: {
        tableNumber: assignedTable.tableNumber,
        zone: assignedTable.zone,
        capacity: assignedTable.capacity
      }
    });
  } catch (err) {
    console.error("Create reservation error:", err);
    res.status(500).json({ error: "Unable to complete table reservation." });
  }
});
app.get("/api/reservations/my", requireAuth, async (req, res) => {
  try {
    const rows = await db.select().from(reservations).where(
      or(
        eq2(reservations.userId, req.authUser.id),
        eq2(reservations.guestEmail, req.authUser.email.toLowerCase())
      )
    ).orderBy(desc(reservations.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("My reservations error:", err);
    res.status(500).json({ error: "Failed to load reservations." });
  }
});
app.get("/api/reservations/lookup/:code", async (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const [row] = await db.select().from(reservations).where(eq2(reservations.bookingCode, code)).limit(1);
    if (!row) {
      return res.status(404).json({ error: "Reservation code not found." });
    }
    res.json({ reservation: row });
  } catch (err) {
    console.error("Lookup reservation error:", err);
    res.status(500).json({ error: "Failed to look up reservation." });
  }
});
app.get("/api/favorites", requireAuth, async (req, res) => {
  try {
    if (req.authUser.id === 0) return res.json([]);
    const rows = await db.select().from(favorites).where(eq2(favorites.userId, req.authUser.id));
    res.json(rows.map((r) => r.foodItemId));
  } catch (err) {
    console.error("Fetch favorites error:", err);
    res.status(500).json({ error: "Failed to load favorites." });
  }
});
app.post("/api/favorites/toggle", requireAuth, async (req, res) => {
  try {
    const { foodItemId } = req.body ?? {};
    if (typeof foodItemId !== "number" || req.authUser.id === 0) {
      return res.status(400).json({ error: "Valid customer account and dish ID required." });
    }
    const existing = await db.select().from(favorites).where(and(eq2(favorites.userId, req.authUser.id), eq2(favorites.foodItemId, foodItemId))).limit(1);
    if (existing.length > 0) {
      await db.delete(favorites).where(eq2(favorites.id, existing[0].id));
      return res.json({ favorited: false });
    }
    await db.insert(favorites).values({ userId: req.authUser.id, foodItemId });
    res.json({ favorited: true });
  } catch (err) {
    console.error("Toggle favorite error:", err);
    res.status(500).json({ error: "Failed to update favorite." });
  }
});
app.get("/api/addresses", requireAuth, async (req, res) => {
  try {
    if (req.authUser.id === 0) return res.json([]);
    const list = await db.select().from(customerAddresses).where(eq2(customerAddresses.userId, req.authUser.id)).orderBy(desc(customerAddresses.isDefault), desc(customerAddresses.id));
    res.json(list);
  } catch (err) {
    console.error("Fetch addresses error:", err);
    res.status(500).json({ error: "Failed to load saved addresses." });
  }
});
app.post("/api/addresses", requireAuth, async (req, res) => {
  try {
    if (req.authUser.id === 0) return res.status(400).json({ error: "Customer account required." });
    const { label, recipientName, phone, street, city, state, postalCode, isDefault } = req.body ?? {};
    if (!street || !city || !postalCode) {
      return res.status(400).json({ error: "Street, city, and postal code are required." });
    }
    if (isDefault) {
      await db.update(customerAddresses).set({ isDefault: false }).where(eq2(customerAddresses.userId, req.authUser.id));
    }
    const [created] = await db.insert(customerAddresses).values({
      userId: req.authUser.id,
      label: label || "Home",
      recipientName: recipientName || req.authUser.name,
      phone: phone || req.authUser.phone || "",
      street,
      city,
      state: state || "Telangana",
      postalCode,
      isDefault: Boolean(isDefault)
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Save address error:", err);
    res.status(500).json({ error: "Failed to save address." });
  }
});
app.delete("/api/addresses/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(customerAddresses).where(and(eq2(customerAddresses.id, id), eq2(customerAddresses.userId, req.authUser.id)));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete address error:", err);
    res.status(500).json({ error: "Failed to delete address." });
  }
});
app.get("/api/reviews", async (_req, res) => {
  try {
    const list = await db.select().from(reviews).where(eq2(reviews.status, "approved")).orderBy(desc(reviews.createdAt)).limit(12);
    res.json(list);
  } catch (err) {
    console.error("Fetch reviews error:", err);
    res.status(500).json({ error: "Failed to load reviews." });
  }
});
app.post("/api/reviews", optionalAuth, async (req, res) => {
  try {
    const { foodItemId, authorName, rating, comment } = req.body ?? {};
    const numRating = Number(rating);
    if (typeof comment !== "string" || comment.trim().length < 5 || Number.isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: "Please provide a star rating (1-5) and a short review." });
    }
    const name = typeof authorName === "string" && authorName.trim() || req.authUser?.name || "Verified Guest";
    const [created] = await db.insert(reviews).values({
      userId: req.authUser && req.authUser.id > 0 ? req.authUser.id : null,
      foodItemId: typeof foodItemId === "number" ? foodItemId : null,
      authorName: name,
      rating: Math.round(numRating),
      comment: comment.trim(),
      status: "approved"
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Post review error:", err);
    res.status(500).json({ error: "Failed to submit review." });
  }
});
app.get("/api/gallery", async (_req, res) => {
  try {
    const list = await db.select().from(gallery).orderBy(gallery.sortOrder, desc(gallery.id));
    res.json(list);
  } catch (err) {
    console.error("Fetch gallery error:", err);
    res.status(500).json({ error: "Failed to load gallery." });
  }
});
app.get("/api/settings", async (_req, res) => {
  try {
    const s = await getSettingsRow();
    if (!s) return res.status(404).json({ error: "Settings not found." });
    const { adminCredentialHash: _hidden, ...publicSettings } = s;
    res.json(publicSettings);
  } catch (err) {
    console.error("Fetch settings error:", err);
    res.status(500).json({ error: "Failed to load restaurant settings." });
  }
});
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body ?? {};
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.includes("@") || typeof message !== "string" || message.trim().length < 5) {
      return res.status(400).json({ error: "Name, valid email, and message are required." });
    }
    const [created] = await db.insert(contactMessages).values({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: typeof phone === "string" ? phone.trim() : null,
      subject: typeof subject === "string" && subject.trim() ? subject.trim() : "General Inquiry",
      message: message.trim()
    }).returning();
    res.status(201).json({ received: true, id: created.id });
  } catch (err) {
    console.error("Contact form error:", err);
    res.status(500).json({ error: "Unable to send message right now." });
  }
});
app.post("/api/newsletter", async (req, res) => {
  try {
    const { email } = req.body ?? {};
    if (typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    await db.insert(newsletterSubscribers).values({ email: email.trim().toLowerCase() }).onConflictDoNothing();
    res.status(201).json({ subscribed: true });
  } catch (err) {
    console.error("Newsletter error:", err);
    res.status(500).json({ error: "Unable to subscribe right now." });
  }
});
app.get("/api/admin/overview", requireAdmin, async (_req, res) => {
  try {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const allCustomers = await db.select({ id: users.id }).from(users);
    const allReservations = await db.select().from(reservations);
    const allOrderItems = await db.select().from(orderItems);
    const validOrders = allOrders.filter((o) => o.status !== "Cancelled");
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingOrdersCount = allOrders.filter(
      (o) => o.status === "Pending" || o.status === "Confirmed" || o.status === "Preparing"
    ).length;
    const dishTotals = /* @__PURE__ */ new Map();
    for (const oi of allOrderItems) {
      const current = dishTotals.get(oi.foodName) ?? { name: oi.foodName, orders: 0, revenue: 0 };
      current.orders += oi.quantity;
      current.revenue += oi.totalPrice;
      dishTotals.set(oi.foodName, current);
    }
    const popularDishes = [...dishTotals.values()].sort((a, b) => b.orders - a.orders).slice(0, 6);
    const statusMap = /* @__PURE__ */ new Map();
    for (const o of allOrders) {
      statusMap.set(o.status, (statusMap.get(o.status) ?? 0) + 1);
    }
    const orderStats = [...statusMap.entries()].map(([status, count2]) => ({ status, count: count2 }));
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const dailyRevenue = days.map((day, idx) => {
      const matching = validOrders.filter((o) => new Date(o.createdAt).getDay() === (idx + 1) % 7);
      const rev = matching.reduce((s, o) => s + o.totalAmount, 0);
      return { day, revenue: rev, orders: matching.length };
    });
    const weeklySales = [
      { week: "Week 1", sales: 42800, orders: 38 },
      { week: "Week 2", sales: 51200, orders: 46 },
      { week: "Week 3", sales: 48900, orders: 43 },
      { week: "This Week", sales: Math.max(totalRevenue, 18400), orders: validOrders.length }
    ];
    const monthlySales = [
      { month: "Jul", revenue: 164e3 },
      { month: "Aug", revenue: 182e3 },
      { month: "Sep", revenue: 195e3 },
      { month: "Oct", revenue: 218e3 },
      { month: "Nov", revenue: 234e3 + totalRevenue }
    ];
    res.json({
      kpis: {
        totalOrders: allOrders.length,
        totalRevenue,
        totalCustomers: allCustomers.length,
        totalReservations: allReservations.length,
        pendingOrders: pendingOrdersCount
      },
      popularDishes,
      orderStats,
      dailyRevenue,
      weeklySales,
      monthlySales
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    res.status(500).json({ error: "Failed to load dashboard overview." });
  }
});
app.post("/api/admin/menu", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      imageUrl,
      cuisineId,
      categoryId,
      isVeg,
      spiceLevel,
      ingredients,
      customizations,
      isPopular,
      isRecommended,
      isSpecialOffer,
      isCombo,
      isAvailable,
      prepTimeMins,
      calories
    } = req.body ?? {};
    if (!name || !description || typeof price !== "number" || !cuisineId || !categoryId) {
      return res.status(400).json({ error: "Name, description, price, cuisine, and category are required." });
    }
    const baseSlug = slugify(String(name));
    const uniqueSlug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
    const [created] = await db.insert(foodItems).values({
      name: String(name).trim(),
      slug: uniqueSlug,
      description: String(description).trim(),
      price: Math.max(1, Math.round(price)),
      originalPrice: typeof originalPrice === "number" && originalPrice > 0 ? Math.round(originalPrice) : null,
      imageUrl: imageUrl || "/src/assets/images/hero_feast_table_1795238539012.jpg",
      cuisineId: Number(cuisineId),
      categoryId: Number(categoryId),
      isVeg: Boolean(isVeg),
      spiceLevel: spiceLevel || "Medium",
      ingredients: Array.isArray(ingredients) ? ingredients : [],
      customizations: Array.isArray(customizations) ? customizations : [],
      isPopular: Boolean(isPopular),
      isRecommended: Boolean(isRecommended),
      isSpecialOffer: Boolean(isSpecialOffer),
      isCombo: Boolean(isCombo),
      isAvailable: isAvailable !== false,
      prepTimeMins: Number(prepTimeMins) || 20,
      calories: Number(calories) || 450
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Admin create dish error:", err);
    res.status(500).json({ error: "Failed to add menu item." });
  }
});
app.patch("/api/admin/menu/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const patch = req.body ?? {};
    const updatePayload = { updatedAt: /* @__PURE__ */ new Date() };
    const allowedFields = [
      "name",
      "description",
      "price",
      "originalPrice",
      "imageUrl",
      "cuisineId",
      "categoryId",
      "isVeg",
      "spiceLevel",
      "ingredients",
      "customizations",
      "isPopular",
      "isRecommended",
      "isSpecialOffer",
      "isCombo",
      "isAvailable",
      "prepTimeMins",
      "calories"
    ];
    for (const key of allowedFields) {
      if (key in patch) {
        updatePayload[key] = patch[key];
      }
    }
    const [updated] = await db.update(foodItems).set(updatePayload).where(eq2(foodItems.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Dish not found." });
    res.json(updated);
  } catch (err) {
    console.error("Admin update dish error:", err);
    res.status(500).json({ error: "Failed to update menu item." });
  }
});
app.delete("/api/admin/menu/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(foodItems).where(eq2(foodItems.id, id));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Admin delete dish error:", err);
    res.status(500).json({ error: "Cannot delete dish referenced by existing orders. Mark unavailable instead." });
  }
});
app.post("/api/admin/categories", requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body ?? {};
    if (!name) return res.status(400).json({ error: "Category name is required." });
    const [created] = await db.insert(foodCategories).values({
      name: String(name).trim(),
      slug: slugify(String(name)),
      description: String(description || name).trim()
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Create category error:", err);
    res.status(500).json({ error: "Failed to create category." });
  }
});
app.delete("/api/admin/categories/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(foodCategories).where(eq2(foodCategories.id, id));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete category error:", err);
    res.status(500).json({ error: "Category is in use by existing dishes." });
  }
});
app.get("/api/admin/orders", requireAdmin, async (_req, res) => {
  try {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const allItems = await db.select().from(orderItems);
    const itemsByOrder = /* @__PURE__ */ new Map();
    for (const item of allItems) {
      const arr = itemsByOrder.get(item.orderId) ?? [];
      arr.push(item);
      itemsByOrder.set(item.orderId, arr);
    }
    res.json(allOrders.map((o) => ({ ...o, items: itemsByOrder.get(o.id) ?? [] })));
  } catch (err) {
    console.error("Admin orders error:", err);
    res.status(500).json({ error: "Failed to load orders." });
  }
});
app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!isValidOrderStatus(status)) {
      return res.status(400).json({ error: "Invalid order status." });
    }
    const [updated] = await db.update(orders).set({ status, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(orders.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Order not found." });
    res.json(updated);
  } catch (err) {
    console.error("Update order status error:", err);
    res.status(500).json({ error: "Failed to update order status." });
  }
});
app.get("/api/admin/reservations", requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(reservations).orderBy(desc(reservations.reservationDate), desc(reservations.id));
    const allTables = await db.select().from(tables);
    const tableMap = Object.fromEntries(allTables.map((t) => [t.id, t]));
    res.json(
      rows.map((r) => ({
        ...r,
        tableNumber: r.tableId ? tableMap[r.tableId]?.tableNumber : null
      }))
    );
  } catch (err) {
    console.error("Admin reservations error:", err);
    res.status(500).json({ error: "Failed to load reservations." });
  }
});
app.patch("/api/admin/reservations/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    const allowed = ["Pending", "Confirmed", "Seated", "Completed", "Cancelled", "Rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid reservation status." });
    }
    const [updated] = await db.update(reservations).set({ status }).where(eq2(reservations.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Reservation not found." });
    res.json(updated);
  } catch (err) {
    console.error("Update reservation status error:", err);
    res.status(500).json({ error: "Failed to update reservation." });
  }
});
app.get("/api/admin/customers", requireAdmin, async (_req, res) => {
  try {
    const list = await db.select({
      id: users.id,
      email: users.email,
      name: users.name,
      phone: users.phone,
      roleName: users.roleName,
      createdAt: users.createdAt
    }).from(users).orderBy(desc(users.createdAt));
    const allOrders = await db.select().from(orders);
    const statsByEmail = /* @__PURE__ */ new Map();
    for (const o of allOrders) {
      if (o.status === "Cancelled") continue;
      const email = o.customerEmail.toLowerCase();
      const prev = statsByEmail.get(email) ?? { orderCount: 0, totalSpent: 0 };
      prev.orderCount += 1;
      prev.totalSpent += o.totalAmount;
      statsByEmail.set(email, prev);
    }
    res.json(
      list.map((u) => ({
        ...u,
        orderCount: statsByEmail.get(u.email.toLowerCase())?.orderCount ?? 0,
        totalSpent: statsByEmail.get(u.email.toLowerCase())?.totalSpent ?? 0
      }))
    );
  } catch (err) {
    console.error("Admin customers error:", err);
    res.status(500).json({ error: "Failed to load customers." });
  }
});
app.get("/api/admin/payments", requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(payments).orderBy(desc(payments.createdAt));
    const allOrders = await db.select().from(orders);
    const orderMap = Object.fromEntries(allOrders.map((o) => [o.id, o]));
    res.json(
      rows.map((p) => ({
        ...p,
        orderNumber: orderMap[p.orderId]?.orderNumber ?? `#${p.orderId}`,
        customerName: orderMap[p.orderId]?.customerName ?? "Guest"
      }))
    );
  } catch (err) {
    console.error("Admin payments error:", err);
    res.status(500).json({ error: "Failed to load payment records." });
  }
});
app.patch("/api/admin/payments/:id/refund", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { refundStatus } = req.body ?? {};
    const [updated] = await db.update(payments).set({
      refundStatus: refundStatus || "processed",
      status: refundStatus === "processed" ? "refunded" : "captured"
    }).where(eq2(payments.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Payment not found." });
    res.json(updated);
  } catch (err) {
    console.error("Admin refund error:", err);
    res.status(500).json({ error: "Failed to update refund status." });
  }
});
app.get("/api/admin/coupons", requireAdmin, async (_req, res) => {
  try {
    const list = await db.select().from(coupons).orderBy(desc(coupons.id));
    res.json(list);
  } catch (err) {
    console.error("Admin coupons error:", err);
    res.status(500).json({ error: "Failed to load coupons." });
  }
});
app.post("/api/admin/coupons", requireAdmin, async (req, res) => {
  try {
    const { code, description, discountType, discountValue, minOrderAmount, maxDiscount } = req.body ?? {};
    if (!code || !description || typeof discountValue !== "number") {
      return res.status(400).json({ error: "Code, description, and discount value are required." });
    }
    const [created] = await db.insert(coupons).values({
      code: String(code).trim().toUpperCase(),
      description: String(description).trim(),
      discountType: discountType === "flat" ? "flat" : "percentage",
      discountValue: Math.max(1, Math.round(discountValue)),
      minOrderAmount: Math.max(0, Math.round(Number(minOrderAmount) || 0)),
      maxDiscount: maxDiscount ? Math.round(Number(maxDiscount)) : null,
      isActive: true
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Admin create coupon error:", err);
    res.status(500).json({ error: "Failed to create coupon." });
  }
});
app.patch("/api/admin/coupons/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isActive } = req.body ?? {};
    const [updated] = await db.update(coupons).set({ isActive: Boolean(isActive) }).where(eq2(coupons.id, id)).returning();
    res.json(updated);
  } catch (err) {
    console.error("Admin toggle coupon error:", err);
    res.status(500).json({ error: "Failed to update coupon." });
  }
});
app.delete("/api/admin/coupons/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(coupons).where(eq2(coupons.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Admin delete coupon error:", err);
    res.status(500).json({ error: "Failed to delete coupon." });
  }
});
app.get("/api/admin/reviews", requireAdmin, async (_req, res) => {
  try {
    const list = await db.select().from(reviews).orderBy(desc(reviews.createdAt));
    res.json(list);
  } catch (err) {
    console.error("Admin reviews error:", err);
    res.status(500).json({ error: "Failed to load reviews." });
  }
});
app.patch("/api/admin/reviews/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body ?? {};
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid review status." });
    }
    const [updated] = await db.update(reviews).set({ status }).where(eq2(reviews.id, id)).returning();
    res.json(updated);
  } catch (err) {
    console.error("Moderate review error:", err);
    res.status(500).json({ error: "Failed to moderate review." });
  }
});
app.post("/api/admin/gallery", requireAdmin, async (req, res) => {
  try {
    const { title, category, imageUrl, caption } = req.body ?? {};
    if (!title || !imageUrl) {
      return res.status(400).json({ error: "Title and image URL are required." });
    }
    const [created] = await db.insert(gallery).values({
      title: String(title).trim(),
      category: String(category || "Dishes"),
      imageUrl: String(imageUrl).trim(),
      caption: String(caption || title).trim()
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error("Add gallery error:", err);
    res.status(500).json({ error: "Failed to add gallery photo." });
  }
});
app.delete("/api/admin/gallery/:id", requireAdmin, async (req, res) => {
  try {
    await db.delete(gallery).where(eq2(gallery.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete gallery error:", err);
    res.status(500).json({ error: "Failed to delete gallery photo." });
  }
});
app.patch("/api/admin/settings", requireAdmin, async (req, res) => {
  try {
    const settings = await getSettingsRow();
    if (!settings) return res.status(404).json({ error: "Settings not found." });
    const patch = req.body ?? {};
    const allowed = [
      "restaurantName",
      "tagline",
      "address",
      "phone",
      "email",
      "whatsappNumber",
      "openingHours",
      "deliveryFee",
      "freeDeliveryThreshold",
      "taxRatePercent",
      "promoBannerText",
      "promoBannerActive"
    ];
    const updatePayload = { updatedAt: /* @__PURE__ */ new Date() };
    for (const k of allowed) {
      if (k in patch) updatePayload[k] = patch[k];
    }
    const [updated] = await db.update(restaurantSettings).set(updatePayload).where(eq2(restaurantSettings.id, settings.id)).returning();
    const { adminCredentialHash: _hidden, ...publicSettings } = updated;
    res.json(publicSettings);
  } catch (err) {
    console.error("Update settings error:", err);
    res.status(500).json({ error: "Failed to update settings." });
  }
});
async function startServer() {
  const PORT = Number(process.env.PORT || 3e3);
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vitePkg = "vite";
    const { createServer: createViteServer } = await import(vitePkg);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path3.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path3.join(distDir, "index.html");
      if (fs2.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Saffron & Ember server running on http://0.0.0.0:${PORT}`);
  });
}
var isDirectServerEntry = /(?:^|[\\/])server\.(?:ts|js|mjs)$/.test(
  process.argv[1] || ""
);
if (!process.env.VERCEL && isDirectServerEntry) {
  startServer();
}
var server_default = app;

// src/vercel-entry.ts
function handler(req, res) {
  return server_default(req, res);
}
export {
  handler as default
};
