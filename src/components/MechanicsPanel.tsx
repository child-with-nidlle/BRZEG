import React, { useMemo, useState } from 'react';
import { Sparkles, CheckCircle2, Flame, Zap, Shield, Anchor, Compass, Pickaxe, Heart, Hammer } from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import { MECHANICS_ALL_100, type MechanicCategory } from '../game/mechanics';

interface MechanicsPanelProps {
  snap: HudSnapshot;
}

type FilterKey = 'all' | 'new50' | MechanicCategory;

const CAT_LABELS: Record<FilterKey, string> = {
  all: 'Wszystkie (100)',
  new50: 'Nowe (#51–100)',
  walka: 'Walka',
  przetrwanie: 'Przetrwanie',
  zbiór: 'Zbiór',
  rzemiosło: 'Rzemiosło',
  żegluga: 'Żegluga',
  eksploracja: 'Eksploracja',
};

function catIcon(cat: MechanicCategory) {
  switch (cat) {
    case 'walka': return <Flame className="w-3.5 h-3.5" />;
    case 'przetrwanie': return <Heart className="w-3.5 h-3.5" />;
    case 'zbiór': return <Pickaxe className="w-3.5 h-3.5" />;
    case 'rzemiosło': return <Shield className="w-3.5 h-3.5" />;
    case 'żegluga': return <Anchor className="w-3.5 h-3.5" />;
    case 'eksploracja': return <Compass className="w-3.5 h-3.5" />;
  }
}

export const MechanicsPanel: React.FC<MechanicsPanelProps> = ({ snap }) => {
  const [cat, setCat] = useState<FilterKey>('all');
  const m = snap.mechanics;

  const filtered = useMemo(() => {
    if (cat === 'all') return MECHANICS_ALL_100;
    if (cat === 'new50') return MECHANICS_ALL_100.filter((it) => it.index > 50);
    return MECHANICS_ALL_100.filter((it) => it.category === cat);
  }, [cat]);

  const getLiveBadge = (id: string): { label: string; hot?: boolean } | null => {
    if (!m) return null;
    switch (id) {
      case 'second_wind':
        return m.secondWindCooldown > 0
          ? { label: `Odnowienie ${Math.ceil(m.secondWindCooldown)} s` }
          : { label: 'Gotowy', hot: true };
      case 'battle_frenzy':
        return m.frenzyStacks > 0 ? { label: `Aktywne ×${m.frenzyStacks}`, hot: true } : null;
      case 'harvest_combo':
        return m.harvestCombo > 0 ? { label: `Seria ×${m.harvestCombo}`, hot: true } : null;
      case 'parry_riposte':
        return m.parryRiposteReady ? { label: 'Kontra gotowa!', hot: true } : null;
      case 'adrenaline':
        return m.adrenalineTimer > 0 ? { label: `${Math.ceil(m.adrenalineTimer)} s`, hot: true } : null;
      case 'blueprint_master':
      case 'hammer_blessing':
        return m.blueprintsBuilt > 0 ? { label: `Szkice: ${m.blueprintsBuilt}`, hot: true } : null;
      case 'lucky_find':
        return { label: `Za ${Math.max(1, Math.ceil(m.luckyFindTimer))} s` };
      case 'starlight_mastery':
        return { label: `Za ${Math.max(1, Math.ceil(m.starlightTimer))} s` };
      default:
        return null;
    }
  };

  return (
    <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-4 flex-1 min-h-0">
      <div className="bg-[rgba(32,28,24,0.92)] border border-[rgba(245,240,230,0.12)] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-[#E0A446]" />
          <div>
            <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
              100 Aktywnych Mechanik Rozgrywki
            </h3>
            <p className="text-[11px] text-[#B8AE9E]">
              Zawiera system szkiców budowli ([E] aby wybudować), pogodę, walkę z bossami i premie z drzewka 2000 ulepszeń.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs tabular-nums">
          {m && m.blueprintsBuilt > 0 && (
            <span className="px-2.5 py-1 rounded bg-[#46C8FF]/15 border border-[#46C8FF]/45 text-[#9BE7FF] font-semibold flex items-center gap-1">
              <Hammer className="w-3 h-3" /> Szkice: {m.blueprintsBuilt}
            </span>
          )}
          {m && m.frenzyStacks > 0 && (
            <span className="px-2.5 py-1 rounded bg-[#D96452]/20 border border-[#D96452]/50 text-[#F2B179] font-semibold flex items-center gap-1">
              <Zap className="w-3 h-3" /> Szał ×{m.frenzyStacks}
            </span>
          )}
          <span className="px-2.5 py-1 rounded bg-[#78B367]/15 border border-[#78B367]/45 text-[#CBE8C2] font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100 / 100
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto brzeg-scroll pb-1">
        {(Object.keys(CAT_LABELS) as FilterKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCat(key)}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              cat === key
                ? 'bg-[#E0A446] text-[#181512] border-[#E0A446] font-semibold'
                : 'bg-[rgba(34,29,24,0.9)] text-[#B8AE9E] border-[rgba(245,240,230,0.1)] hover:text-[#F5F0E6]'
            }`}
          >
            {CAT_LABELS[key]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((mech) => {
          const badge = getLiveBadge(mech.id);
          return (
            <div
              key={mech.id}
              className="rounded-lg p-3.5 bg-[rgba(28,24,20,0.92)] border border-[rgba(245,240,230,0.1)] flex flex-col gap-1.5"
              style={{ borderLeftWidth: 3, borderLeftColor: mech.accentHex }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span style={{ color: mech.accentHex }} className="shrink-0">
                    {catIcon(mech.category)}
                  </span>
                  <span className="font-display text-xs font-semibold text-[#F5F0E6] truncate">
                    #{mech.index} {mech.name}
                  </span>
                </div>
                {badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums shrink-0 ${
                      badge.hot
                        ? 'bg-[#78B367]/20 text-[#CBE8C2] border border-[#78B367]/45'
                        : 'bg-[rgba(245,240,230,0.08)] text-[#B8AE9E]'
                    }`}
                  >
                    {badge.label}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#B8AE9E] leading-snug">
                {mech.description}
              </p>
              <div className="text-[10px] text-[#E0A446]/90 font-medium pt-0.5">
                {mech.unlockHint}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
