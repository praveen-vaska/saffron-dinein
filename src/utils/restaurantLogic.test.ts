import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCouponDiscount,
  calculateCustomizationPrice,
  calculateOrderTotals,
  canCustomerCancelOrder,
  findAvailableTable,
  slugify,
} from './restaurantLogic';

test('calculateCustomizationPrice adds selected option deltas safely', () => {
  const groups = [
    {
      name: 'Portion',
      options: [
        { label: 'Regular', priceDelta: 0 },
        { label: 'Royal Handi (Serves 2)', priceDelta: 260 },
      ],
    },
    {
      name: 'Add-on',
      options: [
        { label: 'Extra Burani Raita', priceDelta: 65 },
      ],
    },
  ];
  assert.equal(
    calculateCustomizationPrice(480, groups, {
      Portion: 'Royal Handi (Serves 2)',
      'Add-on': 'Extra Burani Raita',
    }),
    805
  );
  assert.equal(calculateCustomizationPrice(480, groups, {}), 480);
});

test('calculateCouponDiscount enforces minimum order, max discount cap, and expiry', () => {
  const percentageCoupon = {
    code: 'WELCOME20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderAmount: 500,
    maxDiscount: 250,
    isActive: true,
    expiresAt: null,
  };

  assert.equal(calculateCouponDiscount(400, percentageCoupon).valid, false);
  assert.deepEqual(calculateCouponDiscount(1000, percentageCoupon), {
    valid: true,
    discountAmount: 200,
  });
  assert.deepEqual(calculateCouponDiscount(2000, percentageCoupon), {
    valid: true,
    discountAmount: 250,
  });

  const expiredCoupon = {
    ...percentageCoupon,
    expiresAt: '2020-01-01T00:00:00Z',
  };
  assert.equal(calculateCouponDiscount(1000, expiredCoupon, new Date('2026-06-01T00:00:00Z')).valid, false);
});

test('calculateOrderTotals computes subtotal, discount, tax, and free delivery threshold', () => {
  const totalsBelowThreshold = calculateOrderTotals(
    [{ unitPrice: 400, quantity: 2 }],
    {
      taxRatePercent: 5,
      deliveryFee: 60,
      freeDeliveryThreshold: 999,
    }
  );
  assert.equal(totalsBelowThreshold.subtotal, 800);
  assert.equal(totalsBelowThreshold.taxAmount, 40);
  assert.equal(totalsBelowThreshold.deliveryFee, 60);
  assert.equal(totalsBelowThreshold.freeDeliveryRemaining, 199);
  assert.equal(totalsBelowThreshold.totalAmount, 900);

  const totalsFreeDelivery = calculateOrderTotals(
    [{ unitPrice: 550, quantity: 2 }],
    {
      coupon: {
        code: 'EMBER150',
        discountType: 'flat',
        discountValue: 150,
        minOrderAmount: 800,
        maxDiscount: null,
        isActive: true,
      },
      taxRatePercent: 5,
      deliveryFee: 60,
      freeDeliveryThreshold: 999,
    }
  );
  assert.equal(totalsFreeDelivery.subtotal, 1100);
  assert.equal(totalsFreeDelivery.discountAmount, 150);
  assert.equal(totalsFreeDelivery.taxAmount, 48); // 5% of 950 = 47.5 -> 48
  assert.equal(totalsFreeDelivery.deliveryFee, 0);
  assert.equal(totalsFreeDelivery.totalAmount, 998);
});

test('canCustomerCancelOrder only permits cancellation before kitchen preparation', () => {
  assert.equal(canCustomerCancelOrder('Pending'), true);
  assert.equal(canCustomerCancelOrder('Confirmed'), true);
  assert.equal(canCustomerCancelOrder('Preparing'), false);
  assert.equal(canCustomerCancelOrder('Delivered'), false);
});

test('findAvailableTable prevents overlapping 90-minute window conflicts and respects preferred zone', () => {
  const tables = [
    { id: 1, tableNumber: 'T1', capacity: 2, zone: 'Main Dining', isActive: true },
    { id: 2, tableNumber: 'T2', capacity: 4, zone: 'Chef Counter', isActive: true },
    { id: 3, tableNumber: 'T3', capacity: 4, zone: 'Main Dining', isActive: true },
  ];
  const reservations = [
    {
      tableId: 2,
      reservationDate: '2026-11-21',
      reservationTime: '19:30',
      status: 'Confirmed',
    },
  ];

  // Conflict at 20:00 (30 mins from 19:30) for Chef Counter table 2 -> falls back to T3
  const assigned = findAvailableTable(tables, reservations, '2026-11-21', '20:00', 4, 'Chef Counter');
  assert.equal(assigned?.id, 3);

  // No conflict at 21:30 (120 mins after 19:30) -> prefers Chef Counter table 2
  const laterAssigned = findAvailableTable(tables, reservations, '2026-11-21', '21:30', 4, 'Chef Counter');
  assert.equal(laterAssigned?.id, 2);

  // Party of 10 has no matching table
  const tooLarge = findAvailableTable(tables, reservations, '2026-11-21', '21:30', 10);
  assert.equal(tooLarge, null);
});

test('slugify normalizes dish names cleanly', () => {
  assert.equal(slugify('Hyderabadi Mutton Dum Biryani!'), 'hyderabadi-mutton-dum-biryani');
});
