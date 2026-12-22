import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Download,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import {
  RegionFilter,
  SERVICE_FEE_PER_TICKET,
  SeatTierId,
  TOUR_IMAGES,
  TOUR_SHOWS,
  VINYL_ADDON_PRICE,
} from '../data/tourData';
import { MagneticButton } from './MotionPrimitives';
import { ResilientImage } from './ResilientImage';
import { VenueSeatingMap } from './VenueSeatingMap';

type CheckoutStep = 'select' | 'checkout' | 'confirmed';
type DeliveryMethod = 'digital' | 'will-call';
type PaymentMethod = 'card' | 'apple-pay' | 'bank';

interface TicketBookingModuleProps {
  selectedShowId: string;
  onSelectShowChange: (showId: string) => void;
  onTotalTicketsChange?: (count: number) => void;
}

const EMPTY_QUANTITIES: Record<SeatTierId, number> = {
  'front-pit': 0,
  orchestra: 0,
  'grand-tier': 0,
  'backstage-vip': 0,
};

export const TicketBookingModule: React.FC<TicketBookingModuleProps> = ({
  selectedShowId,
  onSelectShowChange,
  onTotalTicketsChange,
}) => {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [activeTierId, setActiveTierId] = useState<SeatTierId>('orchestra');

  // Preserve per-show ticket selections when browsing cities
  const [quantitiesByShow, setQuantitiesByShow] = useState<
    Record<string, Record<SeatTierId, number>>
  >({
    [TOUR_SHOWS[0].id]: {
      'front-pit': 0,
      orchestra: 2,
      'grand-tier': 0,
      'backstage-vip': 0,
    },
  });

  const [includeVinyl, setIncludeVinyl] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('select');

  // Checkout Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('digital');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
  }>({});
  const [confirmationCode, setConfirmationCode] = useState('');

  const filteredShows = useMemo(() => {
    if (regionFilter === 'all') return TOUR_SHOWS;
    return TOUR_SHOWS.filter((show) => show.region === regionFilter);
  }, [regionFilter]);

  const activeShow = useMemo(
    () => TOUR_SHOWS.find((show) => show.id === selectedShowId) || TOUR_SHOWS[0],
    [selectedShowId]
  );

  const currentQuantities = quantitiesByShow[activeShow.id] || EMPTY_QUANTITIES;

  const selectedLineItems = useMemo(() => {
    return activeShow.tiers
      .filter((tier) => (currentQuantities[tier.id] || 0) > 0)
      .map((tier) => {
        const qty = currentQuantities[tier.id] || 0;
        return {
          tier,
          qty,
          subtotal: qty * tier.price,
        };
      });
  }, [activeShow, currentQuantities]);

  const totalTicketCount = useMemo(
    () => selectedLineItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedLineItems]
  );

  const ticketsSubtotal = useMemo(
    () => selectedLineItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedLineItems]
  );

  const serviceFeeTotal = totalTicketCount * SERVICE_FEE_PER_TICKET;
  const vinylTotal = includeVinyl && totalTicketCount > 0 ? VINYL_ADDON_PRICE : 0;
  const grandTotal = ticketsSubtotal + serviceFeeTotal + vinylTotal;

  const notifyCount = (nextMap: Record<string, Record<SeatTierId, number>>, showId: string) => {
    if (!onTotalTicketsChange) return;
    const q = nextMap[showId] || EMPTY_QUANTITIES;
    const count = Object.values(q).reduce((a, b) => a + b, 0);
    onTotalTicketsChange(count);
  };

  const handleSelectShow = (showId: string) => {
    onSelectShowChange(showId);
    setCheckoutStep('select');
    setFormErrors({});
    notifyCount(quantitiesByShow, showId);
  };

  const handleQuantityDelta = (tierId: SeatTierId, delta: number, maxRemaining: number) => {
    setActiveTierId(tierId);
    setCheckoutStep('select');
    setQuantitiesByShow((prev) => {
      const showQty = { ...(prev[activeShow.id] || EMPTY_QUANTITIES) };
      const current = showQty[tierId] || 0;
      const cap = Math.min(8, maxRemaining);
      const nextVal = Math.max(0, Math.min(cap, current + delta));
      showQty[tierId] = nextVal;
      const nextMap = { ...prev, [activeShow.id]: showQty };
      notifyCount(nextMap, activeShow.id);
      return nextMap;
    });
  };

  const handleRegionChange = (region: RegionFilter) => {
    setRegionFilter(region);
    const matching =
      region === 'all' ? TOUR_SHOWS : TOUR_SHOWS.filter((s) => s.region === region);
    if (matching.length > 0 && !matching.some((s) => s.id === selectedShowId)) {
      handleSelectShow(matching[0].id);
    }
  };

  const validateCheckout = () => {
    const errors: { fullName?: string; email?: string; phone?: string } = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Please enter the ticket holder full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address for pass delivery.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      errors.phone = 'Please enter a valid mobile number (at least 7 digits).';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalTicketCount === 0) return;
    if (!validateCheckout()) return;

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    setConfirmationCode(`SV-2026-${codeNum}`);
    setCheckoutStep('confirmed');
  };

  const handleDownloadReceipt = () => {
    const lines = [
      'SORA VALE — NOCTURNE ACROSS BRIDGES 2026',
      'DIRECT BOX OFFICE CONFIRMATION',
      '-----------------------------------------',
      `Booking Reference: ${confirmationCode}`,
      `Show: ${activeShow.city} — ${activeShow.venue}`,
      `Date: ${activeShow.dayOfWeek}, ${activeShow.dateDisplay}`,
      `Doors: ${activeShow.doorsTime} | Performance: ${activeShow.showTime}`,
      `Attendee: ${fullName.trim()} (${email.trim()})`,
      `Delivery: ${deliveryMethod === 'digital' ? 'Digital Mobile Pass' : 'Venue Will Call'}`,
      '-----------------------------------------',
      ...selectedLineItems.map(
        (item) =>
          `${item.qty} x ${item.tier.name} (${item.tier.sectionCode}) — $${item.subtotal.toFixed(2)}`
      ),
      ...(includeVinyl
        ? [`1 x Signed 180g Gatefold Tour Vinyl (Venue Pickup) — $${VINYL_ADDON_PRICE.toFixed(2)}`]
        : []),
      `Box-Office Service Fee ($${SERVICE_FEE_PER_TICKET.toFixed(2)} x ${totalTicketCount}) — $${serviceFeeTotal.toFixed(2)}`,
      '-----------------------------------------',
      `TOTAL PAID: $${grandTotal.toFixed(2)} USD`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${confirmationCode}-sora-vale-tickets.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetBooking = () => {
    setQuantitiesByShow((prev) => {
      const nextMap = { ...prev, [activeShow.id]: { ...EMPTY_QUANTITIES } };
      notifyCount(nextMap, activeShow.id);
      return nextMap;
    });
    setIncludeVinyl(false);
    setCheckoutStep('select');
    setConfirmationCode('');
  };

  const scrollToSummary = () => {
    const el = document.getElementById('box-office-summary');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="tickets"
      className="relative overflow-x-clip bg-[#F2E9D8] text-[#11100F] py-24 lg:py-32 border-t border-[#11100F]/12"
    >
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        {/* Section Header + Minimal Hairline Region Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-9 border-b border-[#11100F]/15">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.28em] text-[#A7472D] mb-2.5">
              Digital Box Office · Direct Artist Allocation
            </p>
            <h2
              className="font-display font-medium tracking-[-0.02em] text-[#11100F] leading-[1.02]"
              style={{ fontSize: 'clamp(2.4rem, 4.2vw, 3.85rem)', textWrap: 'balance' }}
            >
              Reserve Seats &amp; Hall Passes
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter tour dates by region"
            className="inline-flex items-center border border-[#11100F]/20 bg-[#FAF5EB] self-start md:self-auto"
          >
            {(
              [
                { id: 'all', label: 'All Shows' },
                { id: 'europe', label: 'Europe' },
                { id: 'north-america', label: 'North America' },
              ] as const
            ).map((tab) => {
              const active = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRegionChange(tab.id)}
                  className={`relative px-4 sm:px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32] ${
                    active
                      ? 'bg-[#11100F] text-[#F2E9D8]'
                      : 'text-[#11100F]/70 hover:text-[#11100F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Responsive 2-Column Editorial Box Office */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (7 cols): Show Selector, Interactive Hall Map, Seating Tiers, Vinyl Add-On */}
          <div className="lg:col-span-7 space-y-10">
            {/* 01. Show Selector */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#11100F]">
                  01. Select City &amp; Performance Date
                </h3>
                <span className="text-xs font-mono text-[#11100F]/55 tabular-nums">
                  {filteredShows.length} engagements
                </span>
              </div>

              <div className="flex md:grid md:grid-cols-2 gap-3 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                {filteredShows.map((show) => {
                  const isSelected = show.id === activeShow.id;
                  const lowestPrice = Math.min(...show.tiers.map((t) => t.price));
                  const showQueuedCount = Object.values(
                    quantitiesByShow[show.id] || EMPTY_QUANTITIES
                  ).reduce((a, b) => a + b, 0);

                  return (
                    <button
                      key={show.id}
                      type="button"
                      onClick={() => handleSelectShow(show.id)}
                      className={`min-w-[260px] md:min-w-0 text-left p-4 border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32] ${
                        isSelected
                          ? 'bg-[#11100F] text-[#F2E9D8] border-[#11100F]'
                          : 'bg-[#FAF5EB] text-[#11100F] border-[#11100F]/15 hover:border-[#C65D32]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-medium tabular-nums ${
                            isSelected ? 'text-[#C65D32]' : 'text-[#A7472D]'
                          }`}
                        >
                          {show.dateDisplay} · {show.dayOfWeek}
                        </span>
                        {showQueuedCount > 0 && (
                          <span
                            className={`font-mono text-[11px] font-semibold tabular-nums ${
                              isSelected ? 'text-[#C9B99A]' : 'text-[#C65D32]'
                            }`}
                          >
                            {showQueuedCount} selected
                          </span>
                        )}
                      </div>

                      <p className="font-display text-2xl font-medium mt-1 truncate">
                        {show.city}{' '}
                        <span
                          className={`text-base font-sans font-normal ${
                            isSelected ? 'text-[#C9B99A]' : 'text-[#11100F]/65'
                          }`}
                        >
                          — {show.venue}
                        </span>
                      </p>

                      <div
                        className={`mt-2 flex items-center justify-between gap-2 text-xs ${
                          isSelected ? 'text-[#C9B99A]/85' : 'text-[#11100F]/65'
                        }`}
                      >
                        <span className="truncate">{show.availabilityLabel}</span>
                        <span
                          className={`font-mono font-semibold tabular-nums shrink-0 ${
                            isSelected ? 'text-[#F2E9D8]' : 'text-[#11100F]'
                          }`}
                        >
                          From ${lowestPrice}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. Interactive Hall Plan + Seating Tiers */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#11100F]">
                  02. Choose Hall Section &amp; Quantity
                </h3>
                <span className="text-xs font-mono text-[#11100F]/60 tabular-nums">
                  {activeShow.city} · Doors {activeShow.doorsTime}
                </span>
              </div>

              <VenueSeatingMap
                venueName={activeShow.venue}
                tiers={activeShow.tiers}
                activeTierId={activeTierId}
                quantities={currentQuantities}
                onSelectTier={setActiveTierId}
              />

              {/* Hairline Ticket Tiers */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeShow.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="divide-y divide-[#11100F]/12 border border-[#11100F]/15 bg-[#FAF5EB]"
                >
                  {activeShow.tiers.map((tier) => {
                    const qty = currentQuantities[tier.id] || 0;
                    const isFocused = activeTierId === tier.id;
                    const isSelected = qty > 0;
                    const maxAllowed = Math.min(8, tier.remaining);

                    return (
                      <div
                        key={tier.id}
                        onClick={() => setActiveTierId(tier.id)}
                        className={`p-5 transition-colors duration-150 cursor-pointer border-l-2 ${
                          isSelected
                            ? 'bg-[#F2E9D8] border-l-[#C65D32]'
                            : isFocused
                              ? 'bg-[#F6EFE1] border-l-[#11100F]'
                              : 'border-l-transparent hover:bg-[#F5EEE0]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-2.5">
                              <h4 className="font-display text-2xl font-medium text-[#11100F]">
                                {tier.name}
                              </h4>
                              <span className="font-mono text-[11px] text-[#11100F]/55">
                                {tier.sectionCode}
                              </span>
                              <span aria-hidden="true" className="text-[#11100F]/30">
                                ·
                              </span>
                              <span
                                className={`font-mono text-xs tabular-nums ${
                                  tier.remaining <= 10
                                    ? 'text-[#A7472D] font-semibold'
                                    : 'text-[#C65D32]'
                                }`}
                              >
                                {tier.remaining} remaining
                              </span>
                            </div>

                            <p className="text-sm text-[#11100F]/75 mt-1 leading-relaxed">
                              {tier.description}
                            </p>

                            <p className="text-xs font-mono text-[#11100F]/55 mt-2">
                              {tier.perks.join(' · ')}
                            </p>
                          </div>

                          {/* Price + Touch-Friendly Quantity Stepper */}
                          <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#11100F]/10 shrink-0">
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-xl font-semibold text-[#11100F] tabular-nums">
                                ${tier.price}
                              </p>
                              <p className="text-[11px] font-mono text-[#11100F]/55">
                                per ticket
                              </p>
                            </div>

                            <div
                              className={`inline-flex items-center border bg-[#F2E9D8] ${
                                isSelected ? 'border-[#C65D32]' : 'border-[#11100F]/25'
                              }`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                aria-label={`Decrease quantity for ${tier.name}`}
                                disabled={qty <= 0}
                                onClick={() =>
                                  handleQuantityDelta(tier.id, -1, tier.remaining)
                                }
                                className="w-11 h-11 inline-flex items-center justify-center text-[#11100F] hover:bg-[#EAE0CE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32]"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span
                                aria-live="polite"
                                className={`w-9 text-center font-mono text-sm font-semibold tabular-nums ${
                                  isSelected ? 'text-[#C65D32]' : 'text-[#11100F]'
                                }`}
                              >
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity for ${tier.name}`}
                                disabled={qty >= maxAllowed}
                                onClick={() =>
                                  handleQuantityDelta(tier.id, 1, tier.remaining)
                                }
                                className="w-11 h-11 inline-flex items-center justify-center text-[#11100F] hover:bg-[#EAE0CE] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32]"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Optional Tour Edition Vinyl Keepsake Add-On */}
            <div
              className={`border p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors duration-200 ${
                includeVinyl
                  ? 'bg-[#11100F] text-[#F2E9D8] border-[#11100F]'
                  : 'bg-[#FAF5EB] text-[#11100F] border-[#11100F]/15'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-20 h-16 overflow-hidden shrink-0 bg-[#11100F] border border-[#C9B99A]/30">
                  <ResilientImage
                    src={TOUR_IMAGES.vinylKeepsake}
                    alt="Limited 180g Gatefold Tour Vinyl LP"
                    fallbackTitle="Tour LP"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p
                    className={`text-[10px] font-mono uppercase tracking-[0.22em] ${
                      includeVinyl ? 'text-[#C65D32]' : 'text-[#A7472D]'
                    }`}
                  >
                    Optional Venue Pickup Add-On
                  </p>
                  <h4 className="font-display text-xl font-medium mt-0.5">
                    Nocturne Across Bridges — 180g Gatefold LP
                  </h4>
                  <p
                    className={`text-xs font-mono mt-0.5 tabular-nums ${
                      includeVinyl ? 'text-[#C9B99A]' : 'text-[#11100F]/65'
                    }`}
                  >
                    Collect at hall foyer · ${VINYL_ADDON_PRICE}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIncludeVinyl((v) => !v)}
                aria-pressed={includeVinyl}
                className={`px-5 py-3 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C65D32] ${
                  includeVinyl
                    ? 'bg-[#C65D32] text-[#F2E9D8]'
                    : 'bg-transparent text-[#11100F] border border-[#11100F]/30 hover:bg-[#11100F] hover:text-[#F2E9D8]'
                }`}
              >
                {includeVinyl ? 'Added to Order' : `Add LP · $${VINYL_ADDON_PRICE}`}
              </button>
            </div>
          </div>

          {/* Right Column (5 cols): Sticky Luxury Box Office Ledger */}
          <div id="box-office-summary" className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-[#FAF5EB] text-[#11100F] p-6 sm:p-8 border border-[#11100F]/20">
              {/* Box Office Header */}
              <div className="pb-5 border-b border-[#11100F]/15 flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C65D32] mb-1.5">
                    {checkoutStep === 'confirmed'
                      ? 'Booking Confirmed'
                      : checkoutStep === 'checkout'
                        ? 'Attendee & Payment'
                        : 'Box Office Ledger'}
                  </p>
                  <h3 className="font-display text-3xl font-medium text-[#11100F]">
                    {activeShow.city} · {activeShow.venue}
                  </h3>
                  <p className="font-mono text-xs text-[#11100F]/65 mt-1 tabular-nums">
                    {activeShow.dayOfWeek}, {activeShow.dateDisplay} · Doors{' '}
                    {activeShow.doorsTime}
                  </p>
                </div>
                <Ticket className="w-5 h-5 text-[#C65D32] shrink-0 mt-1" />
              </div>

              <AnimatePresence mode="wait">
                {/* State 1: Order Review */}
                {checkoutStep === 'select' && (
                  <motion.div
                    key="step-select"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="pt-6 space-y-6"
                  >
                    {selectedLineItems.length === 0 ? (
                      <div className="py-10 text-center border border-dashed border-[#11100F]/20 px-4">
                        <p className="text-sm font-medium text-[#11100F]/85">
                          No seats selected for {activeShow.city} yet.
                        </p>
                        <p className="text-xs text-[#11100F]/60 mt-1.5">
                          Use the hall diagram or section steppers on the left to add up to
                          8 seats per tier.
                        </p>
                      </div>
                    ) : (
                      <>
                        <ul className="space-y-3.5">
                          {selectedLineItems.map(({ tier, qty, subtotal }) => (
                            <li
                              key={tier.id}
                              className="flex items-baseline justify-between gap-4 text-sm"
                            >
                              <div>
                                <span className="font-medium text-[#11100F]">
                                  {qty} × {tier.name}
                                </span>
                                <span className="block font-mono text-xs text-[#11100F]/55">
                                  {tier.sectionCode} · ${tier.price} each
                                </span>
                              </div>
                              <span className="font-mono font-semibold text-[#11100F] tabular-nums">
                                ${subtotal.toFixed(2)}
                              </span>
                            </li>
                          ))}

                          {includeVinyl && (
                            <li className="flex items-baseline justify-between gap-4 text-sm pt-3 border-t border-[#11100F]/12">
                              <div>
                                <span className="font-medium text-[#11100F]">
                                  1 × 180g Gatefold Tour LP
                                </span>
                                <span className="block font-mono text-xs text-[#11100F]/55">
                                  Venue foyer pickup
                                </span>
                              </div>
                              <span className="font-mono font-semibold text-[#11100F] tabular-nums">
                                ${VINYL_ADDON_PRICE.toFixed(2)}
                              </span>
                            </li>
                          )}
                        </ul>

                        <div className="pt-5 border-t border-[#11100F]/15 space-y-2.5 text-sm">
                          <div className="flex items-center justify-between text-[#11100F]/75">
                            <span>
                              Box-office fee (${SERVICE_FEE_PER_TICKET.toFixed(2)} ×{' '}
                              {totalTicketCount})
                            </span>
                            <span className="font-mono tabular-nums">
                              ${serviceFeeTotal.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between pt-3 text-base font-semibold text-[#11100F]">
                            <span className="uppercase tracking-[0.14em] text-xs font-mono">
                              Total Due
                            </span>
                            <span className="font-mono text-2xl text-[#C65D32] tabular-nums">
                              ${grandTotal.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </>
                    )}

                    <MagneticButton
                      type="button"
                      disabled={totalTicketCount === 0}
                      onClick={() => setCheckoutStep('checkout')}
                      className="w-full py-4 px-6 bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-semibold uppercase tracking-[0.2em] text-xs disabled:opacity-40 disabled:pointer-events-none transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11100F]"
                    >
                      {totalTicketCount > 0
                        ? `Continue to Checkout (${totalTicketCount} ${
                            totalTicketCount === 1 ? 'Ticket' : 'Tickets'
                          })`
                        : 'Select Tickets to Continue'}
                    </MagneticButton>

                    <div className="flex items-center gap-2.5 text-xs text-[#11100F]/65">
                      <ShieldCheck className="w-4 h-4 text-[#C65D32] shrink-0" />
                      <span>
                        Official artist allocation · Instant mobile pass or box-office
                        pickup
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* State 2: Attendee Details & Payment Form */}
                {checkoutStep === 'checkout' && (
                  <motion.form
                    key="step-checkout"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleConfirmPurchase}
                    noValidate
                    className="pt-6 space-y-4"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#11100F]/75 pb-3 border-b border-[#11100F]/12">
                      <span className="tabular-nums">
                        {totalTicketCount} {totalTicketCount === 1 ? 'Ticket' : 'Tickets'}
                        {includeVinyl ? ' + Tour LP' : ''}
                      </span>
                      <span className="font-semibold text-[#C65D32] tabular-nums">
                        Total: ${grandTotal.toFixed(2)}
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor="attendee-name"
                        className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#11100F]/75 mb-1.5"
                      >
                        Ticket Holder Full Name
                      </label>
                      <input
                        id="attendee-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Clara Lindholm"
                        className="w-full px-3.5 py-2.5 bg-[#F2E9D8] border border-[#11100F]/25 text-sm text-[#11100F] placeholder:text-[#11100F]/35 focus:outline-none focus:border-[#C65D32]"
                      />
                      {formErrors.fullName && (
                        <p className="text-xs text-[#A7472D] mt-1">{formErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="attendee-email"
                        className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#11100F]/75 mb-1.5"
                      >
                        Email Address (For Pass Delivery)
                      </label>
                      <input
                        id="attendee-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="clara@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#F2E9D8] border border-[#11100F]/25 text-sm text-[#11100F] placeholder:text-[#11100F]/35 focus:outline-none focus:border-[#C65D32]"
                      />
                      {formErrors.email && (
                        <p className="text-xs text-[#A7472D] mt-1">{formErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="attendee-phone"
                        className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#11100F]/75 mb-1.5"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="attendee-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 234-8910"
                        className="w-full px-3.5 py-2.5 bg-[#F2E9D8] border border-[#11100F]/25 text-sm text-[#11100F] placeholder:text-[#11100F]/35 focus:outline-none focus:border-[#C65D32]"
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-[#A7472D] mt-1">{formErrors.phone}</p>
                      )}
                    </div>

                    {/* Delivery Selector */}
                    <div>
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#11100F]/75 mb-1.5">
                        Delivery Format
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'digital', label: 'Digital Mobile Pass' },
                            { id: 'will-call', label: 'Box Office Will Call' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDeliveryMethod(opt.id)}
                            className={`py-2.5 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                              deliveryMethod === opt.id
                                ? 'bg-[#11100F] text-[#F2E9D8] border-[#11100F]'
                                : 'bg-[#F2E9D8] text-[#11100F]/75 border-[#11100F]/20 hover:border-[#C65D32]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Payment Method Selector */}
                    <div>
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#11100F]/75 mb-1.5">
                        Payment Method
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'card', label: 'Card' },
                            { id: 'apple-pay', label: 'Apple Pay' },
                            { id: 'bank', label: 'Bank Pay' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPaymentMethod(opt.id)}
                            className={`py-2.5 px-2 text-xs font-semibold border transition-colors cursor-pointer ${
                              paymentMethod === opt.id
                                ? 'bg-[#11100F] text-[#F2E9D8] border-[#11100F]'
                                : 'bg-[#F2E9D8] text-[#11100F]/75 border-[#11100F]/20 hover:border-[#C65D32]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('select')}
                        className="px-5 py-3.5 border border-[#11100F]/30 text-xs uppercase tracking-[0.16em] font-semibold text-[#11100F] hover:bg-[#EAE0CE] transition-colors cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3.5 px-5 bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-semibold uppercase tracking-[0.18em] text-xs transition-colors cursor-pointer tabular-nums"
                      >
                        Complete Order · ${grandTotal.toFixed(2)}
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* State 3: Confirmed Pass & Receipt */}
                {checkoutStep === 'confirmed' && (
                  <motion.div
                    key="step-confirmed"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="pt-6 space-y-5"
                  >
                    <div className="bg-[#11100F] text-[#F2E9D8] p-6 border border-[#C65D32]">
                      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#C9B99A]/20">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[#C65D32] mb-1">
                            <Check className="w-4 h-4 text-[#C65D32]" />
                            <span>Seats Reserved</span>
                          </div>
                          <p className="font-mono text-lg font-semibold tracking-tight tabular-nums">
                            {confirmationCode}
                          </p>
                        </div>

                        <svg
                          width="52"
                          height="52"
                          viewBox="0 0 52 52"
                          aria-hidden="true"
                          className="shrink-0"
                        >
                          <rect width="52" height="52" fill="#F2E9D8" />
                          <rect x="6" y="6" width="12" height="12" fill="#11100F" />
                          <rect x="34" y="6" width="12" height="12" fill="#11100F" />
                          <rect x="6" y="34" width="12" height="12" fill="#11100F" />
                          <rect x="22" y="10" width="8" height="8" fill="#C65D32" />
                          <rect x="22" y="22" width="14" height="8" fill="#11100F" />
                          <rect x="10" y="22" width="8" height="8" fill="#A7472D" />
                          <rect x="24" y="34" width="22" height="12" fill="#11100F" />
                        </svg>
                      </div>

                      <div className="pt-4 space-y-2 text-xs">
                        <p className="font-display text-xl text-[#F2E9D8]">{fullName}</p>
                        <p className="text-[#C9B99A]/85">
                          {deliveryMethod === 'digital'
                            ? `Digital pass sent to ${email}`
                            : `Will Call pickup under ${fullName} (${email})`}
                        </p>
                        <ul className="pt-2 space-y-1 font-mono text-[#F2E9D8]/85">
                          {selectedLineItems.map(({ tier, qty }) => (
                            <li key={tier.id} className="tabular-nums">
                              {qty} × {tier.name} ({tier.sectionCode})
                            </li>
                          ))}
                          {includeVinyl && (
                            <li>1 × 180g Gatefold Tour LP (Foyer Pickup)</li>
                          )}
                        </ul>
                        <p className="pt-2 font-mono font-semibold text-sm text-[#C65D32] tabular-nums">
                          Total Paid: ${grandTotal.toFixed(2)} USD
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadReceipt}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#C65D32] hover:bg-[#A7472D] text-[#F2E9D8] font-semibold uppercase tracking-[0.16em] text-xs transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Pass Receipt</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetBooking}
                        className="inline-flex items-center justify-center gap-2 py-3.5 px-4 border border-[#11100F]/30 text-xs uppercase tracking-[0.14em] font-semibold text-[#11100F] hover:bg-[#EAE0CE] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Book Another</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Mobile Sticky Checkout Bar (< lg only) */}
      {totalTicketCount > 0 && checkoutStep !== 'confirmed' && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[#11100F] border-t border-[#C9B99A]/30 px-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#C9B99A] truncate tabular-nums">
              {activeShow.city} · {totalTicketCount}{' '}
              {totalTicketCount === 1 ? 'Ticket' : 'Tickets'}
            </p>
            <p className="text-sm font-mono font-semibold text-[#F2E9D8] tabular-nums">
              ${grandTotal.toFixed(2)} total
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToSummary}
            className="px-4 py-2.5 bg-[#C65D32] text-[#F2E9D8] text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Review Order
          </button>
        </div>
      )}
    </section>
  );
};
