import React from 'react';
import { Check, Gift, Globe2, MapPin, Mic2, Package, Sparkles } from 'lucide-react';

interface CatalogPlatformViewProps {
  catalog: {
    cities: any[];
    packages: any[];
    themes: any[];
    addons: any[];
    categories: any[];
  } | null;
  categoryCounts?: Record<string, number>;
}

export const CatalogPlatformView: React.FC<CatalogPlatformViewProps> = ({
  catalog,
  categoryCounts = {},
}) => {
  if (!catalog) {
    return (
      <div className="p-8 rounded-2xl bg-[#141316] border border-white/10 text-center text-xs text-zinc-400">
        Loading Namastey catalog configuration...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 12 Artist Categories */}
      <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Mic2 className="w-4 h-4 text-[#F08A5D]" /> Live Performer Categories ({catalog.categories.length})
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Active categories synced to Mobile App, Artist Studio &amp; Website
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {catalog.categories.map((cat) => {
            const count = Number(categoryCounts[cat.id] || 0);
            return (
              <div
                key={cat.id}
                className="p-3.5 rounded-xl bg-black/45 border border-white/10 flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-white">{cat.name}</p>
                  <p className="text-[11px] text-zinc-400">{cat.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="font-mono text-[10px] text-zinc-500">{cat.id}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#C65D32]/20 text-[#F08A5D] font-mono text-[10px] font-bold">
                    {count} live
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Greeting Packages */}
      <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Package className="w-4 h-4 text-blue-400" /> Book a Welcome Packages ({catalog.packages.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {catalog.packages.map((pkg) => (
            <div key={pkg.id} className="p-4 rounded-xl bg-black/45 border border-white/10 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white">{pkg.name}</h4>
                  <p className="text-[11px] text-zinc-400 mt-1">{pkg.description}</p>
                </div>
                {pkg.popular && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C65D32]/20 text-[#F08A5D] text-[10px] font-bold uppercase shrink-0">
                    Popular
                  </span>
                )}
              </div>
              <p className="text-xl font-mono font-bold text-emerald-400">₹{pkg.price}</p>
              <div className="space-y-1 pt-2 border-t border-white/5">
                {(pkg.includes || []).map((inc: string) => (
                  <p key={inc} className="text-[11px] text-zinc-300 flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                    {inc}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cultural Themes & Add-ons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" /> Cultural Welcome Themes ({catalog.themes.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {catalog.themes.map((th) => (
              <div key={th.id} className="p-3.5 rounded-xl bg-black/45 border border-white/10 space-y-1.5">
                <h4 className="text-xs font-bold text-white">{th.name}</h4>
                <p className="text-[11px] text-zinc-400">{th.description}</p>
                <p className="text-[10px] font-mono text-amber-300">Attire: {th.costumes}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Gift className="w-4 h-4 text-pink-400" /> Welcome Add-ons ({catalog.addons.length})
          </h3>
          <div className="space-y-2.5">
            {catalog.addons.map((ad) => (
              <div
                key={ad.id}
                className="p-3 rounded-xl bg-black/45 border border-white/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg">{ad.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{ad.name}</p>
                    <p className="text-[11px] text-zinc-400 truncate">{ad.description}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-400 shrink-0">₹{ad.price}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Service Cities & Arrival Hubs */}
      <div className="bg-[#141316] border border-white/10 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-cyan-400" /> Service Cities &amp; Arrival Hubs ({catalog.cities.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {catalog.cities.map((c) => (
            <div key={c.id} className="p-4 rounded-xl bg-black/45 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F08A5D]" /> {c.name}
                </h4>
                <span className="text-[10px] font-mono text-zinc-400">{c.state}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(c.areas || []).map((ar: any) => (
                  <span
                    key={ar.id}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-zinc-300"
                  >
                    {ar.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

