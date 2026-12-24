import { motion } from 'motion/react';
import { Award, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from '../components/ResilientImage';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      {/* Story Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-5"
        >
          <p className="text-xs font-semibold text-saffron">Our Culinary Heritage</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink leading-tight [text-wrap:balance]">
            Where Regional Indian Hearths Meet Global Gastronomy
          </h1>
          <p className="text-base text-ink-secondary leading-relaxed">
            Founded in Banjara Hills, Saffron &amp; Ember brings together master ustads of Hyderabadi, Andhra, Punjabi, Kerala, and Bengali kitchens alongside classically trained Italian, Japanese, and Mediterranean chefs under one roof.
          </p>
          <p className="text-sm text-ink-secondary leading-relaxed">
            Every spice blend is roasted and stone-ground daily in-house. Our dum biryanis seal in hand-hammered copper degs, while our pasta is hand-rolled each morning from heirloom semolina.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => navigate('/menu')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E51B2A] to-[#B8111E] text-white text-sm font-semibold shadow-lg shadow-[#E51B2A]/20"
            >
              Explore Our Menu
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => navigate('/reservations')}
              className="px-6 py-3 rounded-xl bg-surface border border-edge text-ink text-sm font-semibold hover:border-saffron transition-colors shadow-[var(--shadow-card)]"
            >
              Book a Table
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 rounded-3xl overflow-hidden border border-edge aspect-[16/10] shadow-[var(--shadow-elevated)]"
        >
          <ResilientImage
            src="/src/assets/images/restaurant_interior_chef_1795238538526.jpg"
            alt="Executive Chef plating at Saffron & Ember open kitchen"
          />
        </motion.div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[
          {
            label: 'Our Mission',
            title: 'Uncompromising Authenticity Across Every Table',
            body: 'To preserve the regional depth of Indian state cuisines—from Telangana jowar kitchens to Kerala coastal spice—while honoring the precision of global culinary techniques without shortcuts or artificial bases.',
          },
          {
            label: 'Our Vision',
            title: 'A Gathering Place for Discerning Palates',
            body: 'Whether hosting an intimate anniversary dinner at our Chef’s Counter or delivering a steaming copper-foil biryani feast to your home, every plate must carry warmth, balance, and memorable craftsmanship.',
          },
        ].map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
            className="p-8 rounded-2xl bg-surface border border-edge-subtle space-y-3 shadow-[var(--shadow-card)]"
          >
            <p className="text-xs font-semibold text-saffron">{card.label}</p>
            <h2 className="font-display text-2xl font-bold text-ink">{card.title}</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">{card.body}</p>
          </motion.div>
        ))}
      </section>

      {/* Chef Introduction */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl bg-subtle border border-edge p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[var(--shadow-card)]"
      >
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-saffron">Executive Culinary Leadership</p>
          <h2 className="font-display text-3xl font-bold text-ink">
            Chef Arjun Vardhan &amp; Chef Kenji Takahashi
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            With two decades leading heritage Indian kitchens across Hyderabad, New Delhi, and London, Chef Arjun oversees our regional dum handis, charcoal tandoors, and coastal spice blends. Partnering beside him, Chef Kenji brings precision wood-fired Italian pasta craft and 18-hour Japanese broths to our multi-cuisine pass.
          </p>
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 gap-4 text-center">
          {[
            { value: '100%', label: 'Fresh Whole-Spice Roasting', accent: false },
            { value: 'ISO', label: '22000 Hygiene Certified', accent: true },
            { value: '17', label: 'Authentic Regional Kitchens', accent: false },
            { value: '35m', label: 'Express Thermal Delivery', accent: false },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="p-5 rounded-2xl bg-surface border border-edge-subtle shadow-[var(--shadow-card)]"
            >
              <p
                className={`font-mono text-2xl font-bold tabular-nums ${
                  stat.accent ? 'text-saffron' : 'text-ink'
                }`}
              >
                {stat.value}
              </p>
              <p className="text-xs text-ink-secondary mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Quality, Hygiene & Why Choose Us */}
      <section className="space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-saffron">Our Standards</p>
          <h2 className="font-display text-3xl font-bold text-ink">
            Why Guests Choose Saffron &amp; Ember
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Open-Kitchen Hygiene',
              body: 'Separate vegetarian and non-vegetarian prep stations, temperature-logged cold chains, and FSSAI Grade-A+ sanitation.',
            },
            {
              icon: UtensilsCrossed,
              title: 'Single-Origin Sourcing',
              body: 'Aged Himalayan basmati, Kashmiri Pampore saffron, Guntur chilies, and fresh daily coastal seafood deliveries.',
            },
            {
              icon: Award,
              title: 'Bespoke Hospitality',
              body: 'Thoughtful dietary customization, attentive sommelier-style beverage pairings, and acoustic dining comfort.',
            },
          ].map((card, idx) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.38, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-2xl bg-surface border border-edge-subtle space-y-3 shadow-[var(--shadow-card)]"
            >
              <card.icon className="w-6 h-6 text-saffron" />
              <h3 className="font-display text-xl font-semibold text-ink">{card.title}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">{card.body}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
