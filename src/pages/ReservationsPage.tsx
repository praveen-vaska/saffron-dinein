import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, CheckCircle2, Clock, Search, Users, Utensils } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';
import type { ReservationRecord } from '../types/restaurant';

const TIME_SLOTS = [
  '12:00',
  '13:00',
  '14:00',
  '18:30',
  '19:30',
  '20:30',
  '21:30',
  '22:15',
];

const ZONES = ['Main Dining', 'Chef Counter', 'Private Lounge', 'Patio'];

export function ReservationsPage() {
  const { user, showToast } = useApp();
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [time, setTime] = useState('19:30');
  const [partySize, setPartySize] = useState(2);
  const [seatingPreference, setSeatingPreference] = useState('Main Dining');
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');

  const [availability, setAvailability] = useState<{
    available: boolean;
    suggestedTable: { tableNumber: string; zone: string; capacity: number } | null;
    availableZones: string[];
  } | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    reservation: ReservationRecord;
    table: { tableNumber: string; zone: string; capacity: number };
  } | null>(null);

  // Booking lookup
  const [lookupCode, setLookupCode] = useState('');
  const [lookedUp, setLookedUp] = useState<ReservationRecord | null>(null);

  useEffect(() => {
    if (user) {
      setGuestName((p) => p || user.name);
      setGuestEmail((p) => p || user.email);
      setGuestPhone((p) => p || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function check() {
      setChecking(true);
      try {
        const params = new URLSearchParams({
          date,
          time,
          guests: String(partySize),
          zone: seatingPreference,
        });
        const res = await apiFetch<typeof availability>(
          `/api/reservations/availability?${params.toString()}`
        );
        if (active) setAvailability(res);
      } catch {
        // ignore
      } finally {
        if (active) setChecking(false);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, [date, time, partySize, seatingPreference]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        reservation: ReservationRecord;
        table: { tableNumber: string; zone: string; capacity: number };
      }>('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestPhone,
          reservationDate: date,
          reservationTime: time,
          partySize,
          seatingPreference,
          specialRequests,
        }),
      });
      setConfirmed(res);
      showToast(`Table ${res.table.tableNumber} reserved (${res.reservation.bookingCode})`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to book table.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    try {
      const res = await apiFetch<{ reservation: ReservationRecord }>(
        `/api/reservations/lookup/${encodeURIComponent(lookupCode.trim())}`
      );
      setLookedUp(res.reservation);
    } catch (err: unknown) {
      setLookedUp(null);
      showToast(err instanceof Error ? err.message : 'Booking code not found.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-edge-subtle pb-6"
      >
        <div>
          <p className="text-xs font-semibold text-saffron">Banjara Hills Dining Room</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink mt-1">
            Reserve a Table
          </h1>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2">
          <label htmlFor="res-lookup" className="sr-only">
            Check reservation status by booking code
          </label>
          <input
            id="res-lookup"
            type="text"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            placeholder="Booking code (e.g. RES-8841)"
            className="px-3.5 py-2 rounded-xl bg-surface border border-edge-strong text-xs font-mono text-ink placeholder:text-ink-faint w-52 focus:outline-none focus:border-saffron shadow-[var(--shadow-card)]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-surface border border-edge text-xs font-semibold text-ink hover:border-saffron inline-flex items-center gap-1.5 shadow-[var(--shadow-card)] transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            Check Status
          </button>
        </form>
      </motion.div>

      <AnimatePresence>
        {lookedUp && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-5 rounded-2xl bg-surface border border-saffron/45 flex flex-wrap items-center justify-between gap-4 shadow-[var(--shadow-card)]"
          >
            <div>
              <p className="text-xs font-mono text-saffron">{lookedUp.bookingCode}</p>
              <p className="text-base font-semibold text-ink">
                {lookedUp.guestName} · {lookedUp.partySize} Guests · {lookedUp.seatingPreference}
              </p>
              <p className="text-xs text-ink-secondary mt-0.5 tabular-nums">
                {lookedUp.reservationDate} at {lookedUp.reservationTime}
              </p>
            </div>
            <span className="px-3.5 py-1.5 rounded-lg bg-input border border-edge text-xs font-semibold text-ink">
              Status: {lookedUp.status}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {confirmed ? (
          <motion.div
            key="confirmed"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl mx-auto rounded-3xl bg-surface border border-saffron/45 p-8 sm:p-10 text-center space-y-5 shadow-[var(--shadow-elevated)]"
          >
            <CheckCircle2 className="w-12 h-12 text-emerald-text mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-mono text-saffron">
                Confirmation Code: {confirmed.reservation.bookingCode}
              </p>
              <h2 className="font-display text-3xl font-bold text-ink">
                Your Table is Confirmed
              </h2>
              <p className="text-sm text-ink-secondary">
                We look forward to welcoming {confirmed.reservation.guestName}.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left p-4 rounded-2xl bg-input border border-edge-subtle text-xs">
              <div>
                <p className="text-ink-secondary">Date</p>
                <p className="font-mono text-ink font-semibold mt-0.5">
                  {confirmed.reservation.reservationDate}
                </p>
              </div>
              <div>
                <p className="text-ink-secondary">Time</p>
                <p className="font-mono text-ink font-semibold mt-0.5">
                  {confirmed.reservation.reservationTime}
                </p>
              </div>
              <div>
                <p className="text-ink-secondary">Guests</p>
                <p className="font-mono text-ink font-semibold mt-0.5">
                  {confirmed.reservation.partySize} Guests
                </p>
              </div>
              <div>
                <p className="text-ink-secondary">Assigned Table</p>
                <p className="font-mono text-saffron font-semibold mt-0.5">
                  {confirmed.table.tableNumber} ({confirmed.table.zone})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold"
            >
              Make Another Reservation
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            {/* Booking Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-7 rounded-2xl bg-surface border border-edge-subtle p-6 sm:p-8 space-y-6 shadow-[var(--shadow-card)]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="res-date" className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Reservation Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-saffron absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="res-date"
                      type="date"
                      required
                      min={today}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="res-guests" className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Number of Guests *
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-saffron absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      id="res-guests"
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-ink-secondary">Select Seating Time *</span>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <motion.button
                      key={slot}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => setTime(slot)}
                      className={`py-2.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                        time === slot
                          ? 'bg-gradient-to-r from-[#E51B2A] to-[#B8111E] border-transparent text-white shadow-sm'
                          : 'bg-input border-edge text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {slot}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Zone Preference */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-ink-secondary">Dining Zone</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ZONES.map((z) => (
                    <motion.button
                      key={z}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => setSeatingPreference(z)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                        seatingPreference === z
                          ? 'bg-saffron/15 border-saffron text-saffron font-semibold'
                          : 'bg-input border-edge text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {z}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Live Availability Banner */}
              <div className="p-3.5 rounded-xl bg-input border border-edge text-xs">
                {checking ? (
                  <span className="text-ink-secondary">Checking real-time table inventory...</span>
                ) : availability?.available ? (
                  <span className="text-emerald-text font-medium">
                    Available: Table {availability.suggestedTable?.tableNumber} ({availability.suggestedTable?.zone}, seats {availability.suggestedTable?.capacity})
                  </span>
                ) : (
                  <span className="text-danger-text font-medium">
                    No tables match that exact slot &amp; party size. Choose another time.
                  </span>
                )}
              </div>

              {/* Guest Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-edge-subtle">
                <div>
                  <label htmlFor="res-name" className="block text-xs font-medium text-ink-secondary mb-1">
                    Guest Name *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Kavya Reddy"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div>
                  <label htmlFor="res-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98499 77881"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="res-email" className="block text-xs font-medium text-ink-secondary mb-1">
                    Email Address *
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="res-notes" className="block text-xs font-medium text-ink-secondary mb-1">
                    Special Requests (allergies, anniversary, high chair)
                  </label>
                  <textarea
                    id="res-notes"
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Quiet corner booth or chef tasting notes..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={submitting || (availability !== null && !availability.available)}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold hover:brightness-110 transition-all disabled:opacity-50 shadow-lg shadow-[#E51B2A]/20"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Table Reservation'}
              </motion.button>
            </form>

            {/* Dining Experience Info Card */}
            <aside className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2 text-saffron">
                  <Utensils className="w-5 h-5" />
                  <h2 className="font-display text-xl font-bold text-ink">Dining Zones</h2>
                </div>
                <div className="space-y-3 text-sm text-ink-secondary">
                  <div>
                    <p className="text-ink font-semibold">Main Dining Room</p>
                    <p className="text-xs">Leather banquettes beneath warm brass pendant lights.</p>
                  </div>
                  <div>
                    <p className="text-ink font-semibold">Chef’s Open Counter</p>
                    <p className="text-xs">Front-row views of our tandoor, dum handi hearth, and plating pass.</p>
                  </div>
                  <div>
                    <p className="text-ink font-semibold">Private Lounge (Up to 8 Guests)</p>
                    <p className="text-xs">Intimate acoustic enclosure ideal for celebrations and executive dinners.</p>
                  </div>
                  <div>
                    <p className="text-ink font-semibold">Garden Patio</p>
                    <p className="text-xs">Open-air evening seating with lantern ambiance.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-3 text-xs text-ink-secondary shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2 text-ink font-semibold text-sm">
                  <Clock className="w-4 h-4 text-saffron" />
                  Reservation Policy
                </div>
                <p>Tables are held for 15 minutes past reservation time.</p>
                <p>Each booking blocks a 90-minute dining window to prevent double-booking.</p>
              </div>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
