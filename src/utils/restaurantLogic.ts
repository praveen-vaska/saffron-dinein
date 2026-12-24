export interface CartLineInput {
  unitPrice: number;
  quantity: number;
}

export interface CouponInput {
  code: string;
  discountType: 'percentage' | 'flat' | string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isActive: boolean;
  expiresAt?: Date | string | null;
}

export interface OrderPricingSummary {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
  freeDeliveryRemaining: number;
}

export const ORDER_STATUS_FLOW = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
] as const;

export type OrderStatus = (typeof ORDER_STATUS_FLOW)[number] | 'Cancelled';

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function calculateCustomizationPrice(
  basePrice: number,
  customizationGroups: { name: string; options: { label: string; priceDelta: number }[] }[],
  selected: Record<string, string> = {}
): number {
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

export function calculateCouponDiscount(
  subtotal: number,
  coupon: CouponInput | null,
  now: Date = new Date()
): { valid: boolean; discountAmount: number; reason?: string } {
  if (!coupon) {
    return { valid: true, discountAmount: 0 };
  }
  if (!coupon.isActive) {
    return { valid: false, discountAmount: 0, reason: 'Coupon is no longer active.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now.getTime()) {
    return { valid: false, discountAmount: 0, reason: 'Coupon has expired.' };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimum order of ${formatINR(coupon.minOrderAmount)} required.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = Math.round(coupon.discountValue);
  }

  discount = Math.min(discount, subtotal);
  return { valid: true, discountAmount: Math.max(0, discount) };
}

export function calculateOrderTotals(
  lines: CartLineInput[],
  options: {
    coupon?: CouponInput | null;
    taxRatePercent?: number;
    deliveryFee?: number;
    freeDeliveryThreshold?: number;
    now?: Date;
  } = {}
): OrderPricingSummary {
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
  const taxAmount = Math.round((taxableAmount * taxRatePercent) / 100);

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
    freeDeliveryRemaining,
  };
}

export function canCustomerCancelOrder(status: string): boolean {
  return status === 'Pending' || status === 'Confirmed';
}

export function isValidOrderStatus(status: string): status is OrderStatus {
  return status === 'Cancelled' || (ORDER_STATUS_FLOW as readonly string[]).includes(status);
}

export interface TableCandidate {
  id: number;
  tableNumber: string;
  capacity: number;
  zone: string;
  isActive: boolean;
}

export interface ExistingReservationSlot {
  tableId: number | null;
  reservationDate: string;
  reservationTime: string;
  status: string;
}

export function parseTimeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function findAvailableTable(
  tables: TableCandidate[],
  existingReservations: ExistingReservationSlot[],
  date: string,
  time: string,
  partySize: number,
  preferredZone?: string
): TableCandidate | null {
  const targetMins = parseTimeToMinutes(time);
  if (targetMins < 0 || partySize < 1) return null;

  const activeConflicts = new Set<number>();
  for (const res of existingReservations) {
    if (res.tableId == null) continue;
    if (res.reservationDate !== date) continue;
    if (res.status === 'Cancelled' || res.status === 'Rejected' || res.status === 'Completed') {
      continue;
    }
    const existingMins = parseTimeToMinutes(res.reservationTime);
    // 90-minute dining window conflict check
    if (Math.abs(existingMins - targetMins) < 90) {
      activeConflicts.add(res.tableId);
    }
  }

  const eligible = tables
    .filter((t) => t.isActive && t.capacity >= partySize && !activeConflicts.has(t.id))
    .sort((a, b) => {
      const aPref = preferredZone && a.zone === preferredZone ? 0 : 1;
      const bPref = preferredZone && b.zone === preferredZone ? 0 : 1;
      if (aPref !== bPref) return aPref - bPref;
      return a.capacity - b.capacity;
    });

  return eligible[0] ?? null;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
