export interface CustomizationGroup {
  name: string;
  required?: boolean;
  options: { label: string; priceDelta: number }[];
}

export interface FoodItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice: number | null;
  imageUrl: string;
  cuisineId: number;
  cuisineName?: string;
  cuisineSlug?: string;
  regionGroup?: string;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  isVeg: boolean;
  spiceLevel: string;
  ingredients: string[];
  customizations: CustomizationGroup[];
  isPopular: boolean;
  isRecommended: boolean;
  isSpecialOffer: boolean;
  isCombo: boolean;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
  prepTimeMins: number;
  calories: number;
}

export interface Cuisine {
  id: number;
  name: string;
  slug: string;
  regionGroup: 'Indian' | 'International' | string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}

export interface FoodCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CartItem {
  id: number;
  foodItemId: number;
  slug: string;
  name: string;
  imageUrl: string;
  isVeg: boolean;
  quantity: number;
  selectedCustomization: Record<string, string>;
  availableCustomizations: CustomizationGroup[];
  unitPrice: number;
  lineTotal: number;
}

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  roleName: string;
}

export interface ReviewItem {
  id: number;
  foodItemId: number | null;
  authorName: string;
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  caption: string;
  sortOrder: number;
}

export interface OpeningHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface RestaurantSettings {
  id: number;
  restaurantName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  latitude: number;
  longitude: number;
  openingHours: OpeningHour[];
  deliveryFee: number;
  freeDeliveryThreshold: number;
  taxRatePercent: number;
  heroHeadline: string;
  heroSubheadline: string;
  promoBannerText: string;
  promoBannerActive: boolean;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: {
    recipientName: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
  };
  status: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
  couponCode: string | null;
  paymentMethod: string;
  paymentStatus: string;
  specialInstructions: string | null;
  estimatedDeliveryMins: number;
  createdAt: string;
  items?: {
    id: number;
    foodName: string;
    foodImage: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    customizations: Record<string, string>;
  }[];
}

export interface ReservationRecord {
  id: number;
  bookingCode: string;
  tableId: number | null;
  tableNumber?: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  seatingPreference: string;
  specialRequests: string | null;
  status: string;
  createdAt: string;
}

export interface CouponRecord {
  id: number;
  code: string;
  description: string;
  discountType: 'percentage' | 'flat' | string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isActive?: boolean;
}
