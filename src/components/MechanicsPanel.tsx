import React, { useMemo, useState } from 'react';
import { Sparkles, Search, Lamp, Flower2, Armchair, Anchor, Palette, UtensilsCrossed, Home, Star } from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import {
  DECOR_CATALOG_150,
  DECOR_CATEGORY_LABELS,
  type DecorCategory,
} from '../game/decorations';

interface MechanicsPanelProps {
  snap: HudSnapshot;
  onSelectDecor?: (decorId: string, closeInventory?: boolean) => void;
}

type FilterKey = 'all' | DecorCategory;

function catIcon(cat: DecorCategory) {
  switch (cat) {
    case 'furniture': return <Armchair className="w-3.5 h-3.5" />;
    case 'garden': return <Flower2 className="w-3.5 h-3.5" />;
    case 'lighting': return <Lamp className="w-3.5 h-3.5" />;
    case 'cozy': return <Home className="w-3.5 h-3.5" />;
    case 'tavern': return <UtensilsCrossed className="w-3.5 h-3.5" />;
    case 'nautical': return <Anchor className="w-3.5 h-3.5" />;
    case 'art': return <Palette className="w-3.5 h-3.5" />;
    case 'oriental': return <Star className="w-3.5 h-3.5" />;
  }
}

export const MechanicsPanel: React.FC<MechanicsPanelProps> = ({ snap, onSelectDecor }) => {
  const [cat, setCat] = useState<FilterKey>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DECOR_CATALOG_150.filter((it) => {
      if (cat !== 'all' && it.category !== cat) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q) ||
        DECOR_CATEGORY_LABELS[it.category].toLowerCase().includes(q) ||
        `#${it.index}`.includes(q)
      );
    });
  }, [cat, query]);

  return (
    <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-4 flex-1 min-h-0">
      <div className="bg-[rgba(32,28,24,0.92)] border border-[rgba(245,240,230,0.12)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-[#E0A446]" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              150 Zbędnych Budowli Ozdobnych
            </h3>
            <p className="text-[11px] text-[#B8AE9E]">
              Dekoracje do domu, ogrodu, tarasu i pomostu. Kliknij „Postaw”, ustaw myszką ([R] obrót, [LPM] postaw, [E] obróć postawioną, [B] usuń).
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="px-2.5 py-1 rounded bg-[#78B367]/15 border border-[#78B367]/45 text-[#CBE8C2] font-semibold">
            Postawiono: {snap.placedDecorCount}
          </span>
          <span className="px-2.5 py-1 rounded bg-[#E0A446]/15 border border-[#E0A446]/45 text-[#F7DC88] font-semibold">
            {filtered.length} / {DECOR_CATALOG_150.length}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto brzeg-scroll pb-1">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              cat === 'all'
                ? 'bg-[#E0A446] text-[#181512] border-[#E0A446] font-semibold'
                : 'bg-[rgba(34,29,24,0.9)] text-[#B8AE9E] border-[rgba(245,240,230,0.1)] hover:text-[#F5F0E6]'
            }`}
          >
            Wszystkie ({DECOR_CATALOG_150.length})
          </button>
          {(Object.keys(DECOR_CATEGORY_LABELS) as DecorCategory[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCat(key)}
              className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer flex items-center gap-1.5 ${
                cat === key
                  ? 'bg-[#E0A446] text-[#181512] border-[#E0A446] font-semibold'
                  : 'bg-[rgba(34,29,24,0.9)] text-[#B8AE9E] border-[rgba(245,240,230,0.1)] hover:text-[#F5F0E6]'
              }`}
            >
              {catIcon(key)}
              {DECOR_CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>

        <label className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#B8AE9E] absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj ozdoby..."
            className="pl-8 pr-3 py-1.5 text-xs rounded bg-[rgba(24,21,18,0.92)] border border-[rgba(245,240,230,0.14)] text-[#F5F0E6] placeholder:text-[#8E8578] focus:outline-none focus:border-[#E0A446] w-48"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {filtered.map((item) => {
          const isSelected = snap.selectedDecorId === item.id;
          return (
            <div
              key={item.id}
              className={`rounded-lg p-3 bg-[rgba(28,24,20,0.92)] border flex flex-col gap-1.5 transition-colors ${
                isSelected
                  ? 'border-[#E0A446] bg-[rgba(52,42,28,0.92)]'
                  : 'border-[rgba(245,240,230,0.1)]'
              }`}
              style={{ borderLeftWidth: 4, borderLeftColor: item.primaryColor }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-5 h-5 rounded shrink-0 border border-[rgba(255,255,255,0.28)]"
                    style={{
                      background: `linear-gradient(135deg, ${item.primaryColor} 55%, ${item.accentColor} 55%)`,
                    }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-semibold text-[#F5F0E6] truncate">
                      #{item.index} {item.name}
                    </div>
                    <div className="text-[10px] text-[#B8AE9E] flex items-center gap-1.5">
                      <span>{DECOR_CATEGORY_LABELS[item.category]}</span>
                      {item.glow && (
                        <span className="text-[#FFE082] font-semibold">· Świeci</span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-[#E0A446] font-semibold tabular-nums whitespace-nowrap shrink-0">
                  {snap.isCreative
                    ? '∞'
                    : `${item.costCount} ${item.costMat === 'wood' ? 'dr.' : 'kam.'}`}
                </span>
              </div>

              <p className="text-[11px] text-[#B8AE9E] leading-snug line-clamp-2">
                {item.description}
              </p>

              <div className="flex items-center justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() => onSelectDecor?.(item.id, true)}
                  className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#E0A446] hover:bg-[#f0b758] text-[#181512] transition-colors cursor-pointer"
                >
                  Postaw w świecie
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
