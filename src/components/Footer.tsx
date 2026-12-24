import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MapPin, Phone, MessageCircle, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

export function Footer() {
  const { navigate, settings, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Enter a valid email address.', 'error');
      return;
    }
    setSubscribing(true);
    try {
      await apiFetch('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setEmail('');
      showToast('Subscribed to Saffron & Ember seasonal menus and offers.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const whatsappUrl = `https://wa.me/${(settings?.whatsappNumber || '914048219000').replace(/\D/g, '')}?text=${encodeURIComponent('Hello Saffron & Ember, I would like to inquire about dining or an order.')}`;

  return (
    <footer className="bg-recessed border-t border-edge text-ink-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & Intro */}
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-ink">
            {settings?.restaurantName || 'Saffron & Ember'}
          </h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {settings?.tagline ||
              'Regional Indian heritage copper-handi kitchens paired with global wood-fired craft in Banjara Hills.'}
          </p>
          <div className="flex items-center gap-3 pt-1">
            <motion.a
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface border border-edge text-xs font-medium text-ink hover:border-saffron/60 transition-colors shadow-[var(--shadow-card)]"
            >
              <MessageCircle className="w-4 h-4 text-emerald-text" />
              WhatsApp Concierge
            </motion.a>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-ink">Explore</h4>
          <ul className="space-y-2 text-sm">
            {[
              { label: 'Explore Menu', path: '/menu' },
              { label: 'Reserve a Table', path: '/reservations' },
              { label: 'Track Order', path: '/cart' },
              { label: 'Our Story & Chefs', path: '/about' },
              { label: 'Photo Gallery', path: '/gallery' },
              { label: 'Contact & Location', path: '/contact' },
              { label: 'Admin Portal', path: '/admin' },
            ].map((item) => (
              <li key={item.path}>
                <button
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="hover:text-ink transition-colors text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact & Hours */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-ink">Visit &amp; Contact</h4>
          <div className="space-y-2.5 text-sm">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-saffron shrink-0 mt-0.5" />
              <span>
                {settings?.address ||
                  'Plot 42, Road No. 12, Banjara Hills, Hyderabad 500034'}
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-saffron shrink-0" />
              <span className="tabular-nums">
                {settings?.phone || '+91 40 4821 9000'}
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-saffron shrink-0" />
              <span>{settings?.email || 'concierge@saffronandember.in'}</span>
            </p>
            <p className="text-xs text-ink-muted pt-1">
              Mon–Fri: 11:30 AM – 11:30 PM · Sat–Sun: 8:30 AM – 12:00 AM
            </p>
          </div>
        </div>

        {/* Newsletter */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-ink">Chef’s Table Dispatch</h4>
          <p className="text-sm text-ink-secondary">
            Receive tasting menu previews, seasonal regional festivals, and private dining invitations.
          </p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address for newsletter
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className="flex-1 min-w-0 px-3.5 py-2 rounded-lg bg-surface border border-edge-strong text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-saffron"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={subscribing}
              aria-label="Subscribe to newsletter"
              className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-medium hover:brightness-110 transition-all disabled:opacity-60 shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </form>
        </div>
      </div>

      <div className="border-t border-edge-subtle py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
        <p>© {new Date().getFullYear()} Saffron &amp; Ember Hospitality. All rights reserved.</p>
        <div className="flex items-center gap-5">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            Instagram
          </a>
          <a
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            Facebook
          </a>
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            YouTube
          </a>
        </div>
      </div>
    </footer>
  );
}
