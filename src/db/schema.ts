import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const roles = pgTable('roles', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // 'admin' | 'staff' | 'customer'
  description: text('description').notNull(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(), // Firebase Auth UID or custom auth UUID
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  phone: text('phone'),
  passwordHash: text('password_hash'),
  roleId: integer('role_id').references(() => roles.id),
  roleName: text('role_name').notNull().default('customer'), // 'admin' | 'customer'
  resetToken: text('reset_token'),
  resetExpiresAt: timestamp('reset_expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cuisines = pgTable('cuisines', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  regionGroup: text('region_group').notNull(), // 'Indian' | 'International'
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const foodCategories = pgTable('food_categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});

export interface CustomizationGroup {
  name: string;
  required?: boolean;
  options: { label: string; priceDelta: number }[];
}

export const foodItems = pgTable('food_items', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull(),
  price: integer('price').notNull(), // In INR
  originalPrice: integer('original_price'),
  imageUrl: text('image_url').notNull(),
  cuisineId: integer('cuisine_id')
    .references(() => cuisines.id)
    .notNull(),
  categoryId: integer('category_id')
    .references(() => foodCategories.id)
    .notNull(),
  isVeg: boolean('is_veg').notNull().default(true),
  spiceLevel: text('spice_level').notNull().default('Medium'), // 'Mild' | 'Medium' | 'Spicy' | 'Extra Spicy'
  ingredients: jsonb('ingredients').$type<string[]>().notNull().default([]),
  customizations: jsonb('customizations').$type<CustomizationGroup[]>().notNull().default([]),
  isPopular: boolean('is_popular').notNull().default(false),
  isRecommended: boolean('is_recommended').notNull().default(false),
  isSpecialOffer: boolean('is_special_offer').notNull().default(false),
  isCombo: boolean('is_combo').notNull().default(false),
  isAvailable: boolean('is_available').notNull().default(true),
  rating: real('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(24),
  prepTimeMins: integer('prep_time_mins').notNull().default(20),
  calories: integer('calories').notNull().default(420),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const cartItems = pgTable('cart_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  sessionKey: text('session_key').notNull(),
  foodItemId: integer('food_item_id')
    .references(() => foodItems.id, { onDelete: 'cascade' })
    .notNull(),
  quantity: integer('quantity').notNull().default(1),
  selectedCustomization: jsonb('selected_customization').$type<Record<string, string>>().default({}),
  unitPrice: integer('unit_price').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const customerAddresses = pgTable('customer_addresses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  label: text('label').notNull().default('Home'),
  recipientName: text('recipient_name').notNull(),
  phone: text('phone').notNull(),
  street: text('street').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  postalCode: text('postal_code').notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  discountType: text('discount_type').notNull(), // 'percentage' | 'flat'
  discountValue: integer('discount_value').notNull(),
  minOrderAmount: integer('min_order_amount').notNull().default(0),
  maxDiscount: integer('max_discount'),
  isActive: boolean('is_active').notNull().default(true),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export interface DeliveryAddressJson {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  deliveryAddress: jsonb('delivery_address').$type<DeliveryAddressJson>().notNull(),
  status: text('status').notNull().default('Pending'),
  subtotal: integer('subtotal').notNull(),
  discountAmount: integer('discount_amount').notNull().default(0),
  taxAmount: integer('tax_amount').notNull(),
  deliveryFee: integer('delivery_fee').notNull(),
  totalAmount: integer('total_amount').notNull(),
  couponCode: text('coupon_code'),
  paymentMethod: text('payment_method').notNull(), // 'razorpay' | 'cod'
  paymentStatus: text('payment_status').notNull().default('pending'), // 'pending' | 'paid' | 'failed' | 'refunded'
  specialInstructions: text('special_instructions'),
  estimatedDeliveryMins: integer('estimated_delivery_mins').notNull().default(35),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  foodItemId: integer('food_item_id').references(() => foodItems.id),
  foodName: text('food_name').notNull(),
  foodImage: text('food_image').notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: integer('unit_price').notNull(),
  totalPrice: integer('total_price').notNull(),
  customizations: jsonb('customizations').$type<Record<string, string>>().default({}),
});

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id),
  gateway: text('gateway').notNull(), // 'razorpay' | 'cod'
  gatewayOrderId: text('gateway_order_id'),
  gatewayPaymentId: text('gateway_payment_id'),
  gatewaySignature: text('gateway_signature'),
  amount: integer('amount').notNull(),
  currency: text('currency').notNull().default('INR'),
  status: text('status').notNull().default('created'),
  refundStatus: text('refund_status').default('none'),
  mode: text('mode').notNull().default('demo'), // 'live' | 'demo'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const tables = pgTable('tables', {
  id: serial('id').primaryKey(),
  tableNumber: text('table_number').notNull().unique(),
  capacity: integer('capacity').notNull(),
  zone: text('zone').notNull(), // 'Main Dining' | 'Chef Counter' | 'Private Lounge' | 'Patio'
  isActive: boolean('is_active').notNull().default(true),
});

export const reservations = pgTable('reservations', {
  id: serial('id').primaryKey(),
  bookingCode: text('booking_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  tableId: integer('table_id').references(() => tables.id),
  guestName: text('guest_name').notNull(),
  guestEmail: text('guest_email').notNull(),
  guestPhone: text('guest_phone').notNull(),
  reservationDate: text('reservation_date').notNull(), // YYYY-MM-DD
  reservationTime: text('reservation_time').notNull(), // HH:MM
  partySize: integer('party_size').notNull(),
  seatingPreference: text('seating_preference').notNull().default('Main Dining'),
  specialRequests: text('special_requests'),
  status: text('status').notNull().default('Pending'), // 'Pending' | 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled' | 'Rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  foodItemId: integer('food_item_id').references(() => foodItems.id, { onDelete: 'cascade' }),
  authorName: text('author_name').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  status: text('status').notNull().default('approved'), // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const gallery = pgTable('gallery', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'Dishes' | 'Ambience' | 'Kitchen' | 'Events'
  imageUrl: text('image_url').notNull(),
  caption: text('caption').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export interface OpeningHourEntry {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export const restaurantSettings = pgTable('restaurant_settings', {
  id: serial('id').primaryKey(),
  restaurantName: text('restaurant_name').notNull(),
  tagline: text('tagline').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  openingHours: jsonb('opening_hours').$type<OpeningHourEntry[]>().notNull(),
  deliveryFee: integer('delivery_fee').notNull().default(60),
  freeDeliveryThreshold: integer('free_delivery_threshold').notNull().default(999),
  taxRatePercent: integer('tax_rate_percent').notNull().default(5),
  heroHeadline: text('hero_headline').notNull(),
  heroSubheadline: text('hero_subheadline').notNull(),
  promoBannerText: text('promo_banner_text').notNull(),
  promoBannerActive: boolean('promo_banner_active').notNull().default(true),
  adminCredentialHash: text('admin_credential_hash'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const favorites = pgTable('favorites', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  foodItemId: integer('food_item_id')
    .references(() => foodItems.id, { onDelete: 'cascade' })
    .notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const foodItemsRelations = relations(foodItems, ({ one, many }) => ({
  cuisine: one(cuisines, {
    fields: [foodItems.cuisineId],
    references: [cuisines.id],
  }),
  category: one(foodCategories, {
    fields: [foodItems.categoryId],
    references: [foodCategories.id],
  }),
  reviews: many(reviews),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  foodItem: one(foodItems, {
    fields: [orderItems.foodItemId],
    references: [foodItems.id],
  }),
}));
