import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

function RestaurantMapMarker({
  lat,
  lng,
  name,
  address,
}: {
  lat: number;
  lng: number;
  name: string;
  address: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        title={name}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#E51B2A" borderColor="#F5B942" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)}>
          <div className="text-[#171717] p-1 max-w-[210px]">
            <p className="font-bold text-sm">{name}</p>
            <p className="text-xs text-neutral-600 mt-0.5">{address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactPage() {
  const { settings, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Private Dining & Events');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const lat = settings?.latitude ?? 17.4156;
  const lng = settings?.longitude ?? 78.4347;
  const restaurantName = settings?.restaurantName || 'Saffron & Ember';
  const restaurantAddress =
    settings?.address || 'Plot 42, Road No. 12, Banjara Hills, Hyderabad 500034';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast('Your message has been sent to our concierge.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const whatsappUrl = `https://wa.me/${(settings?.whatsappNumber || '914048219000').replace(/\D/g, '')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="border-b border-edge-subtle pb-6 space-y-2"
      >
        <p className="text-xs font-semibold text-saffron">Concierge &amp; Directions</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink">
          Contact &amp; Visit Us
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 rounded-2xl bg-surface border border-edge-subtle p-6 sm:p-8 space-y-6 shadow-[var(--shadow-card)]"
        >
          <h2 className="font-display text-2xl font-bold text-ink">Send a Message</h2>

          {sent && (
            <div className="p-4 rounded-xl bg-[var(--toast-success-bg)] border border-[var(--toast-success-border)] text-xs text-[var(--toast-success-text)]">
              Thank you for reaching out. Our hospitality team will reply within 2 hours.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ct-name" className="block text-xs font-medium text-ink-secondary mb-1">
                  Your Name *
                </label>
                <input
                  id="ct-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
                />
              </div>
              <div>
                <label htmlFor="ct-phone" className="block text-xs font-medium text-ink-secondary mb-1">
                  Phone Number
                </label>
                <input
                  id="ct-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ct-email" className="block text-xs font-medium text-ink-secondary mb-1">
                Email Address *
              </label>
              <input
                id="ct-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
              />
            </div>

            <div>
              <label htmlFor="ct-subject" className="block text-xs font-medium text-ink-secondary mb-1">
                Inquiry Topic
              </label>
              <select
                id="ct-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink focus:outline-none focus:border-saffron"
              >
                <option value="Private Dining & Events">Private Dining &amp; Events</option>
                <option value="Catering & Corporate">Catering &amp; Corporate Feasts</option>
                <option value="Order Support">Order Support</option>
                <option value="Feedback">Dining Feedback</option>
              </select>
            </div>

            <div>
              <label htmlFor="ct-message" className="block text-xs font-medium text-ink-secondary mb-1">
                Message *
              </label>
              <textarea
                id="ct-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your event, inquiry, or feedback..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-input border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={sending}
              className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-60 shadow-lg shadow-[#E51B2A]/20"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending...' : 'Send Message'}
            </motion.button>
          </form>
        </motion.div>

        {/* Contact Details + Opening Hours + Google Maps */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-4 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-2xl font-bold text-ink">Restaurant Information</h2>
            <div className="space-y-3 text-sm text-ink-secondary">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-saffron shrink-0 mt-0.5" />
                <span>{restaurantAddress}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-saffron shrink-0" />
                <span className="tabular-nums">{settings?.phone || '+91 40 4821 9000'}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-saffron shrink-0" />
                <span>{settings?.email || 'concierge@saffronandember.in'}</span>
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-input border border-edge text-xs font-semibold text-ink hover:border-emerald-500/60 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-text" />
                Chat on WhatsApp
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-input border border-edge text-xs font-semibold text-ink hover:border-saffron transition-colors"
              >
                Open in Google Maps
              </a>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="rounded-2xl bg-surface border border-edge-subtle p-6 space-y-3 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 text-ink font-semibold text-sm">
              <Clock className="w-4 h-4 text-saffron" />
              Opening Hours
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {(settings?.openingHours || []).map((oh) => (
                <div
                  key={oh.day}
                  className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-input border border-edge-subtle"
                >
                  <span className="text-ink-secondary">{oh.day}</span>
                  <span className="font-mono text-ink tabular-nums">
                    {oh.closed ? 'Closed' : `${oh.open} – ${oh.close}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Google Maps Platform Interactive Map */}
          <div className="rounded-2xl overflow-hidden border border-edge bg-surface h-[340px] shadow-[var(--shadow-card)]">
            {mapsApiKey ? (
              <APIProvider
                apiKey={mapsApiKey}
                libraries={['marker']}
                language="en"
                region="IN"
              >
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{ lat, lng }}
                  defaultZoom={15}
                  gestureHandling="cooperative"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <RestaurantMapMarker
                    lat={lat}
                    lng={lng}
                    name={restaurantName}
                    address={restaurantAddress}
                  />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <MapPin className="w-8 h-8 text-[#E51B2A]" />
                <p className="font-display text-lg font-semibold text-ink">{restaurantName}</p>
                <p className="text-xs text-ink-secondary max-w-xs">{restaurantAddress}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg bg-input border border-edge text-xs font-semibold text-saffron hover:border-saffron transition-colors"
                >
                  Get Directions on Google Maps
                </a>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
