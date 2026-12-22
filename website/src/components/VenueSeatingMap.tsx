import React from 'react';
import { SeatTier, SeatTierId } from '../data/tourData';

interface VenueSeatingMapProps {
  venueName: string;
  tiers: SeatTier[];
  activeTierId: SeatTierId;
  quantities: Record<SeatTierId, number>;
  onSelectTier: (tierId: SeatTierId) => void;
}

export const VenueSeatingMap: React.FC<VenueSeatingMapProps> = ({
  venueName,
  tiers,
  activeTierId,
  quantities,
  onSelectTier,
}) => {
  const getTier = (id: SeatTierId) => tiers.find((t) => t.id === id);

  const isSelectedOrInBag = (id: SeatTierId) =>
    activeTierId === id || (quantities[id] || 0) > 0;

  const zoneFill = (id: SeatTierId) => {
    if (isSelectedOrInBag(id)) return '#C65D32';
    return '#EAE0CE';
  };

  const zoneStroke = (id: SeatTierId) => {
    const tier = getTier(id);
    if (isSelectedOrInBag(id)) return '#11100F';
    if (tier && tier.remaining <= 10) return '#A7472D';
    return '#B5A588';
  };

  const zoneText = (id: SeatTierId) => {
    if (isSelectedOrInBag(id)) return '#F2E9D8';
    return '#11100F';
  };

  const activeTier = getTier(activeTierId);

  return (
    <div className="bg-[#FAF5EB] border border-[#11100F]/15 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#A7472D]">
            Architectural Hall Diagram
          </p>
          <h4 className="font-display text-2xl font-medium text-[#11100F] mt-0.5">
            {venueName}
          </h4>
        </div>
        {activeTier && (
          <p className="text-xs font-mono text-[#11100F]/75 tabular-nums">
            Focused: {activeTier.name} · ${activeTier.price}
          </p>
        )}
      </div>

      <div className="w-full overflow-hidden bg-[#11100F] border border-[#11100F] p-3 sm:p-4">
        <svg
          viewBox="0 0 600 288"
          className="w-full h-auto select-none"
          role="img"
          aria-label={`Interactive seating diagram for ${venueName}`}
        >
          {/* Dark Concert Stage */}
          <rect
            x="175"
            y="14"
            width="250"
            height="42"
            rx="2"
            fill="#1E1B18"
            stroke="#C9B99A"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <text
            x="300"
            y="39"
            textAnchor="middle"
            fill="#F2E9D8"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="2.2"
          >
            STAGE · GRAND PIANO &amp; STRINGS
          </text>

          {/* Front Pit Standing */}
          <g
            onClick={() => onSelectTier('front-pit')}
            className="cursor-pointer transition-opacity hover:opacity-90"
            role="button"
            tabIndex={0}
            aria-label={`Select ${getTier('front-pit')?.name || 'Front Pit'}, $${getTier('front-pit')?.price}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectTier('front-pit');
              }
            }}
          >
            <rect
              x="165"
              y="68"
              width="270"
              height="48"
              rx="2"
              fill={zoneFill('front-pit')}
              stroke={zoneStroke('front-pit')}
              strokeWidth="1.5"
            />
            <text
              x="300"
              y="90"
              textAnchor="middle"
              fill={zoneText('front-pit')}
              fontSize="12"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              {getTier('front-pit')?.name}
            </text>
            <text
              x="300"
              y="106"
              textAnchor="middle"
              fill={zoneText('front-pit')}
              fillOpacity={isSelectedOrInBag('front-pit') ? 0.9 : 0.72}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              ${getTier('front-pit')?.price} · {getTier('front-pit')?.remaining} LEFT
            </text>
          </g>

          {/* Orchestra Floor */}
          <g
            onClick={() => onSelectTier('orchestra')}
            className="cursor-pointer transition-opacity hover:opacity-90"
            role="button"
            tabIndex={0}
            aria-label={`Select ${getTier('orchestra')?.name || 'Orchestra'}, $${getTier('orchestra')?.price}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectTier('orchestra');
              }
            }}
          >
            <rect
              x="125"
              y="128"
              width="350"
              height="62"
              rx="2"
              fill={zoneFill('orchestra')}
              stroke={zoneStroke('orchestra')}
              strokeWidth="1.5"
            />
            <text
              x="300"
              y="156"
              textAnchor="middle"
              fill={zoneText('orchestra')}
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              {getTier('orchestra')?.name}
            </text>
            <text
              x="300"
              y="174"
              textAnchor="middle"
              fill={zoneText('orchestra')}
              fillOpacity={isSelectedOrInBag('orchestra') ? 0.9 : 0.72}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              ${getTier('orchestra')?.price} · {getTier('orchestra')?.remaining} LEFT
            </text>
          </g>

          {/* Grand Tier Balcony */}
          <g
            onClick={() => onSelectTier('grand-tier')}
            className="cursor-pointer transition-opacity hover:opacity-90"
            role="button"
            tabIndex={0}
            aria-label={`Select ${getTier('grand-tier')?.name || 'Grand Tier'}, $${getTier('grand-tier')?.price}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectTier('grand-tier');
              }
            }}
          >
            <path
              d="M75 204 L525 204 L500 264 L100 264 Z"
              fill={zoneFill('grand-tier')}
              stroke={zoneStroke('grand-tier')}
              strokeWidth="1.5"
              strokeLinejoin="miter"
            />
            <text
              x="300"
              y="231"
              textAnchor="middle"
              fill={zoneText('grand-tier')}
              fontSize="12.5"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              {getTier('grand-tier')?.name}
            </text>
            <text
              x="300"
              y="249"
              textAnchor="middle"
              fill={zoneText('grand-tier')}
              fillOpacity={isSelectedOrInBag('grand-tier') ? 0.9 : 0.72}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              ${getTier('grand-tier')?.price} · {getTier('grand-tier')?.remaining} LEFT
            </text>
          </g>

          {/* Backstage / Rehearsal Salon VIP Box (Right Wing) */}
          <g
            onClick={() => onSelectTier('backstage-vip')}
            className="cursor-pointer transition-opacity hover:opacity-90"
            role="button"
            tabIndex={0}
            aria-label={`Select ${getTier('backstage-vip')?.name || 'Rehearsal Salon Package'}, $${getTier('backstage-vip')?.price}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectTier('backstage-vip');
              }
            }}
          >
            <rect
              x="492"
              y="68"
              width="92"
              height="122"
              rx="2"
              fill={zoneFill('backstage-vip')}
              stroke={zoneStroke('backstage-vip')}
              strokeWidth="1.5"
            />
            <text
              x="538"
              y="118"
              textAnchor="middle"
              fill={zoneText('backstage-vip')}
              fontSize="11"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              Salon
            </text>
            <text
              x="538"
              y="133"
              textAnchor="middle"
              fill={zoneText('backstage-vip')}
              fontSize="11"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
            >
              VIP
            </text>
            <text
              x="538"
              y="153"
              textAnchor="middle"
              fill={zoneText('backstage-vip')}
              fillOpacity={isSelectedOrInBag('backstage-vip') ? 0.9 : 0.72}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              ${getTier('backstage-vip')?.price}
            </text>
          </g>

          {/* Left Sound Desk (Muted Unavailable Tech Zone) */}
          <rect
            x="16"
            y="68"
            width="92"
            height="122"
            rx="2"
            fill="#1D1A18"
            stroke="#C9B99A"
            strokeOpacity="0.28"
            strokeDasharray="4 4"
          />
          <text
            x="62"
            y="126"
            textAnchor="middle"
            fill="#C9B99A"
            fillOpacity="0.65"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            SOUND
          </text>
          <text
            x="62"
            y="141"
            textAnchor="middle"
            fill="#C9B99A"
            fillOpacity="0.65"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            DESK
          </text>
        </svg>
      </div>

      {/* Category Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-[#11100F]/75">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#EAE0CE] border border-[#B5A588]" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#C65D32]" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#EAE0CE] border border-[#A7472D]" />
            Limited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#1D1A18] border border-dashed border-[#C9B99A]" />
            Tech / Unavailable
          </span>
        </div>
        <span className="text-[#11100F]/55">Max 8 seats / tier</span>
      </div>
    </div>
  );
};
