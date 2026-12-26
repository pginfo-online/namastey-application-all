import React, { useEffect, useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { apiService } from '../services/api';
import {
  getTodayDateInputValue,
  normalizeIndianMobile,
  parseScheduledDateTime,
  validateEmail,
  validateIndianMobile,
  validateName,
} from '../utils/validation';
import {
  FALLBACK_ADDONS,
  FALLBACK_CITIES,
  FALLBACK_PACKAGES,
  FALLBACK_THEMES,
} from '../data/namasteyData';

interface BookWelcomeModuleProps {
  user: any;
  prefillNotes: string;
  onRequireAuth: () => void;
  onBookingCreated: (booking: any) => void;
}

const OCCASIONS = ['Airport VIP', 'Wedding Entry', 'Corporate Gala', 'House Party'];

export const BookWelcomeModule: React.FC<BookWelcomeModuleProps> = ({
  user,
  prefillNotes,
  onRequireAuth,
  onBookingCreated,
}) => {
  const [cities, setCities] = useState<any[]>(FALLBACK_CITIES);
  const [packages, setPackages] = useState<any[]>(FALLBACK_PACKAGES);
  const [themes, setThemes] = useState<any[]>(FALLBACK_THEMES);
  const [addons, setAddons] = useState<any[]>(FALLBACK_ADDONS);

  const [fromCity, setFromCity] = useState('Mumbai');
  const [fromArea, setFromArea] = useState('Mumbai Airport Terminal 2');
  const [toCity, setToCity] = useState('Mumbai');
  const [toArea, setToArea] = useState('Bandra');
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [scheduledTime, setScheduledTime] = useState('18:30');
  const [selectedPkgId, setSelectedPkgId] = useState('namastey-classic');
  const [selectedThemeId, setSelectedThemeId] = useState('indian-traditional');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['flowers']);

  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState(2);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successBooking, setSuccessBooking] = useState<any>(null);

  useEffect(() => {
    if (prefillNotes) setSpecialInstructions(prefillNotes);
  }, [prefillNotes]);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || '');
      setCustomerMobile((prev) => prev || normalizeIndianMobile(user.mobile || ''));
      setCustomerEmail((prev) => prev || user.email || '');
    } else {
      setCustomerName('');
      setCustomerMobile('');
      setCustomerEmail('');
    }
  }, [user]);

  useEffect(() => {
    Promise.all([
      apiService.getCities().catch(() => null),
      apiService.getPackages().catch(() => null),
      apiService.getThemes().catch(() => null),
      apiService.getAddons().catch(() => null),
    ]).then(([c, p, t, a]) => {
      if (c?.data?.cities?.length) setCities(c.data.cities);
      if (p?.data?.packages?.length) setPackages(p.data.packages);
      if (t?.data?.themes?.length) setThemes(t.data.themes);
      if (a?.data?.addons?.length) setAddons(a.data.addons);
    });
  }, []);

  const fromAreas = useMemo(
    () => cities.find((c) => c.name === fromCity)?.areas || [],
    [cities, fromCity]
  );
  const toAreas = useMemo(
    () => cities.find((c) => c.name === toCity)?.areas || [],
    [cities, toCity]
  );

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const addonsTotal = addons
    .filter((a) => selectedAddonIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const totalAmount = (selectedPkg?.price || 0) + addonsTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      onRequireAuth();
      return;
    }

    const cleanName = customerName.trim();
    const cleanMobile = normalizeIndianMobile(customerMobile);
    const cleanEmail = customerEmail.trim();

    if (!validateName(cleanName)) {
      return setError('Please enter guest full name (at least 2 characters).');
    }
    if (!validateIndianMobile(cleanMobile)) {
      return setError('Please enter a valid 10-digit Indian mobile number.');
    }
    if (!validateEmail(cleanEmail)) {
      return setError('Please enter a valid guest email address.');
    }

    const scheduledDt = parseScheduledDateTime(scheduledDate, scheduledTime);
    if (!scheduledDt) {
      return setError('Please choose a valid welcome date and time.');
    }
    if (scheduledDt.getTime() <= Date.now()) {
      return setError('Welcome date and time must be in the future.');
    }

    setSubmitting(true);
    try {
      const res = await apiService.createBooking({
        fromCity,
        fromArea,
        toCity,
        toArea,
        scheduledDate: scheduledDt.toISOString(),
        scheduledTime,
        packageId: selectedPkgId,
        culturalThemeId: selectedThemeId,
        addonIds: selectedAddonIds,
        specialInstructions: specialInstructions.trim(),
        customerName: cleanName,
        customerMobile: cleanMobile,
        customerEmail: cleanEmail,
        numberOfGuests: Math.max(1, Number(numberOfGuests) || 1),
      });
      setSuccessBooking(res.data.booking);
      onBookingCreated(res.data.booking);
    } catch (err: any) {
      setError(err.message || 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="book-welcome" className="bg-[#11100F] border-t border-[#C9B99A]/15 py-20">
      <div className="max-w-[1380px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C65D32] mb-2 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Core Experience
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F2E9D8]">
              Book a Welcome
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() =>
                  setSpecialInstructions((prev) =>
                    prev && !prev.startsWith('Occasion:')
                      ? `${prev} • Occasion: ${occ}`
                      : `Occasion: ${occ}`
                  )
                }
                className="px-3.5 py-1.5 bg-[#1B1917] border border-[#C9B99A]/25 hover:border-[#C65D32] text-xs text-[#F2E9D8] transition-colors cursor-pointer"
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#1B1917] border border-[#C9B99A]/20 p-6 sm:p-8"
        >
          {/* Left: Location, Schedule & Guest Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  From City
                </label>
                <select
                  value={fromCity}
                  onChange={(e) => {
                    const next = e.target.value;
                    setFromCity(next);
                    const areas = cities.find((c) => c.name === next)?.areas || [];
                    if (areas[0]) setFromArea(areas[0].name);
                  }}
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  Pickup Location
                </label>
                <select
                  value={fromArea}
                  onChange={(e) => setFromArea(e.target.value)}
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                >
                  {fromAreas.map((a: any) => (
                    <option key={a.id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  To City
                </label>
                <select
                  value={toCity}
                  onChange={(e) => {
                    const next = e.target.value;
                    setToCity(next);
                    const areas = cities.find((c) => c.name === next)?.areas || [];
                    if (areas[0]) setToArea(areas[0].name);
                  }}
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  Drop Location
                </label>
                <select
                  value={toArea}
                  onChange={(e) => setToArea(e.target.value)}
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                >
                  {toAreas.map((a: any) => (
                    <option key={a.id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  Date
                </label>
                <input
                  type="date"
                  min={getTodayDateInputValue()}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  required
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                  Time
                </label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  required
                  className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Guest Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8] placeholder:text-[#F2E9D8]/35"
              />
              <input
                type="tel"
                placeholder="Guest Mobile (10 digits) *"
                maxLength={14}
                value={customerMobile}
                onChange={(e) => setCustomerMobile(normalizeIndianMobile(e.target.value))}
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8] placeholder:text-[#F2E9D8]/35"
              />
              <input
                type="email"
                placeholder="Guest Email *"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8] placeholder:text-[#F2E9D8]/35"
              />
              <input
                type="number"
                min={1}
                placeholder="Number of Guests"
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(Number(e.target.value) || 1)}
                className="h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Special Instructions / Requested Artist or Host..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full p-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8] placeholder:text-[#F2E9D8]/35"
            />
          </div>

          {/* Right: Package, Cultural Theme, Add-Ons & Confirm */}
          <div className="lg:col-span-5 space-y-5 border-t lg:border-t-0 lg:border-l border-[#C9B99A]/15 pt-6 lg:pt-0 lg:pl-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                1. Greeting Package
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {packages.map((pkg) => {
                  const active = selectedPkgId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`p-3 text-left border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C65D32] bg-[#C65D32]/15'
                          : 'border-[#C9B99A]/20 bg-[#11100F] hover:border-[#C9B99A]/45'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#F2E9D8]">{pkg.name}</p>
                      <p className="font-mono text-xs text-[#C65D32] mt-1">₹{pkg.price}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                2. Cultural Theme
              </p>
              <select
                value={selectedThemeId}
                onChange={(e) => setSelectedThemeId(e.target.value)}
                className="w-full h-11 px-3 bg-[#11100F] border border-[#C9B99A]/25 text-sm text-[#F2E9D8]"
              >
                {themes.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A] mb-2">
                3. Add-Ons
              </p>
              <div className="flex flex-wrap gap-2">
                {addons.map((addon) => {
                  const active = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`px-3 py-1.5 text-xs border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C65D32] bg-[#C65D32] text-[#F2E9D8]'
                          : 'border-[#C9B99A]/20 bg-[#11100F] text-[#F2E9D8]/80'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{addon.name} (₹{addon.price})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p className="text-xs text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 px-3 py-2">
                {error}
              </p>
            )}

            {successBooking && (
              <div className="text-xs text-[#4ADE80] bg-[#22C55E]/10 border border-[#22C55E]/30 px-3 py-2.5">
                Booking Confirmed! ID: <strong className="font-mono">{successBooking.bookingId}</strong>
              </div>
            )}

            <div className="pt-4 border-t border-[#C9B99A]/15 flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9B99A]">
                  Estimated Total
                </p>
                <p className="font-mono text-2xl font-semibold text-[#F2E9D8]">
                  ₹{totalAmount}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#C65D32] hover:bg-[#A7472D] disabled:opacity-60 text-[#F2E9D8] text-xs font-semibold uppercase tracking-[0.2em] cursor-pointer transition-colors"
              >
                {submitting ? 'Booking...' : user ? 'Confirm Welcome' : 'Sign In & Book'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

