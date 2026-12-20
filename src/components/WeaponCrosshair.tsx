import React from 'react';
import type { ItemId } from '../game/types';

interface WeaponCrosshairProps {
  itemId: ItemId | null;
  weaponLabel?: string;
}

export const WeaponCrosshair: React.FC<WeaponCrosshairProps> = ({ itemId, weaponLabel }) => {
  const renderSvg = () => {
    switch (itemId) {
      // --- BOWS ---
      case 'bow':
        return (
          <g>
            <path d="M22 42 Q50 52 78 42" fill="none" stroke="#f5d17a" strokeWidth="1.5" opacity="0.65" />
            <line x1="50" y1="30" x2="50" y2="44" stroke="#f5d17a" strokeWidth="1.8" />
            <line x1="50" y1="56" x2="50" y2="82" stroke="#f5d17a" strokeWidth="1.5" opacity="0.85" />
            <line x1="42" y1="64" x2="58" y2="64" stroke="#f5d17a" strokeWidth="1.4" />
            <line x1="45" y1="74" x2="55" y2="74" stroke="#f5d17a" strokeWidth="1.2" opacity="0.8" />
            <line x1="28" y1="50" x2="42" y2="50" stroke="#f5d17a" strokeWidth="1.6" />
            <line x1="58" y1="50" x2="72" y2="50" stroke="#f5d17a" strokeWidth="1.6" />
            <circle cx="50" cy="50" r="2.2" fill="#ffe296" />
          </g>
        );
      case 'bow_recurve':
        return (
          <g>
            <path d="M24 34 Q18 50 24 66" fill="none" stroke="#a6e667" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M76 34 Q82 50 76 66" fill="none" stroke="#a6e667" strokeWidth="2.2" strokeLinecap="round" />
            <polyline points="42,57 50,50 58,57" fill="none" stroke="#d4ff9c" strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="32" y1="50" x2="42" y2="50" stroke="#a6e667" strokeWidth="1.5" />
            <line x1="58" y1="50" x2="68" y2="50" stroke="#a6e667" strokeWidth="1.5" />
            <line x1="46" y1="68" x2="54" y2="68" stroke="#a6e667" strokeWidth="1.3" />
            <circle cx="50" cy="50" r="2" fill="#e8ffd1" />
          </g>
        );
      case 'bow_long':
        return (
          <g>
            <line x1="50" y1="18" x2="50" y2="43" stroke="#f0c869" strokeWidth="1.5" />
            <line x1="50" y1="57" x2="50" y2="88" stroke="#f0c869" strokeWidth="1.5" />
            <line x1="18" y1="50" x2="42" y2="50" stroke="#f0c869" strokeWidth="1.6" />
            <line x1="58" y1="50" x2="82" y2="50" stroke="#f0c869" strokeWidth="1.6" />
            <line x1="40" y1="60" x2="60" y2="60" stroke="#f0c869" strokeWidth="1.3" />
            <line x1="43" y1="70" x2="57" y2="70" stroke="#f0c869" strokeWidth="1.3" />
            <line x1="46" y1="80" x2="54" y2="80" stroke="#f0c869" strokeWidth="1.2" opacity="0.8" />
            <circle cx="32" cy="50" r="1.4" fill="#ffe7a6" />
            <circle cx="68" cy="50" r="1.4" fill="#ffe7a6" />
            <circle cx="50" cy="50" r="2" fill="#fff3cc" />
          </g>
        );
      case 'bow_obsidian':
        return (
          <g>
            <polygon points="50,24 76,50 50,76 24,50" fill="none" stroke="#c07aff" strokeWidth="1.6" opacity="0.85" />
            <line x1="16" y1="50" x2="36" y2="50" stroke="#d5a3ff" strokeWidth="1.8" />
            <line x1="64" y1="50" x2="84" y2="50" stroke="#d5a3ff" strokeWidth="1.8" />
            <line x1="50" y1="16" x2="50" y2="34" stroke="#d5a3ff" strokeWidth="1.6" />
            <line x1="50" y1="66" x2="50" y2="84" stroke="#d5a3ff" strokeWidth="1.6" />
            <polygon points="50,45 55,50 50,55 45,50" fill="#e6c4ff" />
          </g>
        );

      // --- CROSSBOWS ---
      case 'crossbow_heavy':
        return (
          <g>
            <polyline points="20,40 16,50 20,60" fill="none" stroke="#b9c8d6" strokeWidth="2.2" />
            <polyline points="80,40 84,50 80,60" fill="none" stroke="#b9c8d6" strokeWidth="2.2" />
            <line x1="28" y1="50" x2="72" y2="50" stroke="#dce7f0" strokeWidth="1.6" />
            <line x1="50" y1="50" x2="50" y2="84" stroke="#dce7f0" strokeWidth="1.6" />
            <line x1="38" y1="60" x2="62" y2="60" stroke="#9eb3c7" strokeWidth="1.5" />
            <line x1="42" y1="70" x2="58" y2="70" stroke="#9eb3c7" strokeWidth="1.4" />
            <line x1="45" y1="79" x2="55" y2="79" stroke="#9eb3c7" strokeWidth="1.2" />
            <circle cx="50" cy="50" r="2.6" fill="#ffcf5c" />
          </g>
        );
      case 'crossbow_repeat':
        return (
          <g>
            <rect x="34" y="34" width="32" height="32" fill="none" stroke="#e8bc52" strokeWidth="1.4" strokeDasharray="7 5" />
            <circle cx="28" cy="50" r="2.2" fill="#ffe180" />
            <circle cx="72" cy="50" r="2.2" fill="#ffe180" />
            <line x1="42" y1="30" x2="58" y2="30" stroke="#ffd86e" strokeWidth="2" />
            <line x1="42" y1="70" x2="58" y2="70" stroke="#ffd86e" strokeWidth="2" />
            <circle cx="50" cy="50" r="2.4" fill="#fff1ba" />
          </g>
        );

      // --- PISTOLS ---
      case 'pirate_pistol':
        return (
          <g>
            <circle cx="50" cy="50" r="18" fill="none" stroke="#e6ba5e" strokeWidth="1.8" />
            <line x1="50" y1="22" x2="50" y2="34" stroke="#e6ba5e" strokeWidth="2" />
            <line x1="50" y1="66" x2="50" y2="78" stroke="#e6ba5e" strokeWidth="2" />
            <line x1="22" y1="50" x2="34" y2="50" stroke="#e6ba5e" strokeWidth="2" />
            <line x1="66" y1="50" x2="78" y2="50" stroke="#e6ba5e" strokeWidth="2" />
            <circle cx="50" cy="50" r="2.5" fill="#fff0c4" />
          </g>
        );
      case 'pistol_dual':
        return (
          <g>
            <circle cx="34" cy="50" r="11" fill="none" stroke="#f0c869" strokeWidth="1.8" />
            <circle cx="34" cy="50" r="2" fill="#fff1c2" />
            <circle cx="66" cy="50" r="11" fill="none" stroke="#f0c869" strokeWidth="1.8" />
            <circle cx="66" cy="50" r="2" fill="#fff1c2" />
            <line x1="45" y1="50" x2="55" y2="50" stroke="#ff9c42" strokeWidth="1.4" opacity="0.85" />
            <circle cx="50" cy="50" r="1.8" fill="#ff9c42" />
          </g>
        );
      case 'pistol_blunderbuss':
        return (
          <g>
            <circle cx="50" cy="50" r="32" fill="none" stroke="#f2cf7e" strokeWidth="2" strokeDasharray="8 6" />
            <circle cx="50" cy="50" r="2.6" fill="#ffdf8a" />
            <circle cx="34" cy="40" r="2" fill="#ffe7a8" opacity="0.85" />
            <circle cx="66" cy="40" r="2" fill="#ffe7a8" opacity="0.85" />
            <circle cx="34" cy="60" r="2" fill="#ffe7a8" opacity="0.85" />
            <circle cx="66" cy="60" r="2" fill="#ffe7a8" opacity="0.85" />
          </g>
        );
      case 'pistol_musket':
        return (
          <g>
            <circle cx="50" cy="50" r="38" fill="none" stroke="#dbe5ed" strokeWidth="1.2" opacity="0.85" />
            <line x1="4" y1="50" x2="46" y2="50" stroke="#e9f1f7" strokeWidth="1.2" />
            <line x1="54" y1="50" x2="96" y2="50" stroke="#e9f1f7" strokeWidth="1.2" />
            <line x1="50" y1="4" x2="50" y2="46" stroke="#e9f1f7" strokeWidth="1.2" />
            <line x1="50" y1="54" x2="50" y2="96" stroke="#e9f1f7" strokeWidth="1.2" />
            {[26, 36, 64, 74].map((p) => (
              <React.Fragment key={p}>
                <circle cx={p} cy="50" r="1.4" fill="#e9f1f7" />
                <circle cx="50" cy={p} r="1.4" fill="#e9f1f7" />
              </React.Fragment>
            ))}
            <circle cx="50" cy="50" r="2.2" fill="#ff3b30" />
          </g>
        );
      case 'pistol_flare':
        return (
          <g>
            <polygon points="50,20 76,66 24,66" fill="none" stroke="#ff7a29" strokeWidth="2" />
            <circle cx="50" cy="50" r="12" fill="none" stroke="#ffbb52" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="50" cy="50" r="3.2" fill="#ffdf70" />
          </g>
        );
      case 'pistol_hand_cannon':
        return (
          <g>
            <circle cx="50" cy="50" r="28" fill="none" stroke="#ff9933" strokeWidth="2.2" />
            <circle cx="50" cy="50" r="14" fill="none" stroke="#ffd27d" strokeWidth="1.6" />
            <line x1="14" y1="50" x2="26" y2="50" stroke="#ff9933" strokeWidth="2.4" />
            <line x1="74" y1="50" x2="86" y2="50" stroke="#ff9933" strokeWidth="2.4" />
            <line x1="50" y1="68" x2="50" y2="88" stroke="#ff9933" strokeWidth="2" />
            <line x1="42" y1="80" x2="58" y2="80" stroke="#ffd27d" strokeWidth="1.8" />
            <circle cx="50" cy="50" r="2.6" fill="#ff6600" />
          </g>
        );

      // --- WAR MACHINES ---
      case 'wm_ballista':
        return (
          <g>
            <polyline points="20,30 20,20 30,20" fill="none" stroke="#85e3ff" strokeWidth="2.4" />
            <polyline points="80,30 80,20 70,20" fill="none" stroke="#85e3ff" strokeWidth="2.4" />
            <polyline points="20,70 20,80 30,80" fill="none" stroke="#85e3ff" strokeWidth="2.4" />
            <polyline points="80,70 80,80 70,80" fill="none" stroke="#85e3ff" strokeWidth="2.4" />
            <line x1="30" y1="50" x2="45" y2="50" stroke="#d8f5ff" strokeWidth="1.8" />
            <line x1="55" y1="50" x2="70" y2="50" stroke="#d8f5ff" strokeWidth="1.8" />
            <line x1="50" y1="30" x2="50" y2="45" stroke="#d8f5ff" strokeWidth="1.8" />
            <line x1="50" y1="55" x2="50" y2="70" stroke="#d8f5ff" strokeWidth="1.8" />
            <polygon points="50,45 55,50 50,55 45,50" fill="#85e3ff" />
          </g>
        );
      case 'wm_catapult':
        return (
          <g>
            <circle cx="50" cy="50" r="24" fill="none" stroke="#d8dce0" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="50" y1="20" x2="50" y2="90" stroke="#d8dce0" strokeWidth="1.3" opacity="0.8" />
            <line x1="36" y1="62" x2="64" y2="62" stroke="#f0c869" strokeWidth="1.8" />
            <line x1="40" y1="74" x2="60" y2="74" stroke="#f0c869" strokeWidth="1.6" />
            <line x1="44" y1="86" x2="56" y2="86" stroke="#f0c869" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="4" fill="none" stroke="#f0c869" strokeWidth="1.8" />
          </g>
        );
      case 'wm_flamethrower':
        return (
          <g>
            <path d="M22 30 Q36 50 22 70" fill="none" stroke="#ff6600" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M78 30 Q64 50 78 70" fill="none" stroke="#ff6600" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M34 38 Q42 50 34 62" fill="none" stroke="#ffbe3b" strokeWidth="2" strokeLinecap="round" />
            <path d="M66 38 Q58 50 66 62" fill="none" stroke="#ffbe3b" strokeWidth="2" strokeLinecap="round" />
            <circle cx="50" cy="50" r="3" fill="#ffdf70" />
          </g>
        );
      case 'wm_mortar':
        return (
          <g>
            <circle cx="50" cy="50" r="34" fill="none" stroke="#ff8822" strokeWidth="1.6" strokeDasharray="10 6" />
            <line x1="50" y1="16" x2="50" y2="92" stroke="#ffbb66" strokeWidth="1.4" />
            <line x1="34" y1="62" x2="66" y2="62" stroke="#ffbb66" strokeWidth="1.6" />
            <line x1="38" y1="74" x2="62" y2="74" stroke="#ffbb66" strokeWidth="1.5" />
            <line x1="42" y1="86" x2="58" y2="86" stroke="#ffbb66" strokeWidth="1.4" />
            <text x="68" y="64" fill="#ffd999" fontSize="8" fontFamily="monospace">100</text>
            <text x="64" y="76" fill="#ffd999" fontSize="8" fontFamily="monospace">200</text>
            <circle cx="50" cy="50" r="3" fill="#ff6600" />
          </g>
        );
      case 'wm_tesla':
        return (
          <g>
            <polygon points="50,18 78,34 78,66 50,82 22,66 22,34" fill="none" stroke="#5ef2ff" strokeWidth="1.8" />
            <polyline points="20,26 30,36 26,40 38,44" fill="none" stroke="#a6f9ff" strokeWidth="1.6" />
            <polyline points="80,26 70,36 74,40 62,44" fill="none" stroke="#a6f9ff" strokeWidth="1.6" />
            <polyline points="20,74 30,64 26,60 38,56" fill="none" stroke="#a6f9ff" strokeWidth="1.6" />
            <polyline points="80,74 70,64 74,60 62,56" fill="none" stroke="#a6f9ff" strokeWidth="1.6" />
            <circle cx="50" cy="50" r="4" fill="#c9fbff" />
          </g>
        );

      // --- SHIELDS ---
      case 'shield_wood':
      case 'shield_iron':
      case 'shield_spiked':
      case 'shield_aegis':
      case 'shield_dragon': {
        const stroke =
          itemId === 'shield_dragon'
            ? '#ff9d2e'
            : itemId === 'shield_aegis'
            ? '#63f0ff'
            : itemId === 'shield_spiked'
            ? '#ff6b6b'
            : itemId === 'shield_iron'
            ? '#c9d6e0'
            : '#d4a36a';
        return (
          <g>
            <path d="M50 22 L72 31 V50 C72 64 62 74 50 80 C38 74 28 64 28 50 V31 Z" fill="none" stroke={stroke} strokeWidth="2" opacity="0.9" />
            {itemId === 'shield_spiked' && (
              <path d="M50 14 V22 M80 28 L72 32 M80 56 L72 52 M20 28 L28 32 M20 56 L28 52 M50 80 V88" stroke="#ffd9d9" strokeWidth="2.2" />
            )}
            {itemId === 'shield_aegis' && (
              <polygon points="50,35 61,50 50,65 39,50" fill="none" stroke="#b3faff" strokeWidth="1.8" />
            )}
            {itemId === 'shield_dragon' && (
              <polygon points="50,34 62,50 50,66 38,50" fill="none" stroke="#ff551a" strokeWidth="2" />
            )}
            {itemId === 'shield_iron' && (
              <path d="M50 28 V72 M34 48 H66" stroke={stroke} strokeWidth="1.6" opacity="0.7" />
            )}
            <circle cx="50" cy="50" r="2.6" fill={stroke} />
          </g>
        );
      }

      // --- MELEE SPECIALS ---
      case 'weapon_halberd':
        return (
          <g>
            <line x1="50" y1="16" x2="50" y2="84" stroke="#dce6ee" strokeWidth="1.8" />
            <path d="M50 32 L64 42 L50 56" fill="none" stroke="#f0c869" strokeWidth="1.8" />
            <line x1="36" y1="50" x2="44" y2="50" stroke="#dce6ee" strokeWidth="1.8" />
            <circle cx="50" cy="50" r="2.4" fill="#fff0c4" />
          </g>
        );
      case 'weapon_warhammer':
        return (
          <g>
            <rect x="30" y="34" width="40" height="32" fill="none" stroke="#b9c8d6" strokeWidth="2" />
            <line x1="22" y1="50" x2="36" y2="50" stroke="#f0c869" strokeWidth="2.4" />
            <line x1="64" y1="50" x2="78" y2="50" stroke="#f0c869" strokeWidth="2.4" />
            <circle cx="50" cy="50" r="3" fill="#ffe180" />
          </g>
        );
      case 'weapon_katana':
        return (
          <g>
            <line x1="24" y1="76" x2="44" y2="56" stroke="#f0f6fa" strokeWidth="2" strokeLinecap="round" />
            <line x1="56" y1="44" x2="76" y2="24" stroke="#f0f6fa" strokeWidth="2" strokeLinecap="round" />
            <line x1="38" y1="44" x2="62" y2="56" stroke="#f0c869" strokeWidth="1.2" opacity="0.65" />
            <circle cx="50" cy="50" r="2.4" fill="#ff3b30" />
          </g>
        );
      case 'weapon_scythe':
        return (
          <g>
            <path d="M26 68 A28 28 0 1 1 74 32" fill="none" stroke="#c88dff" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="50" cy="50" r="2.8" fill="#e8caff" />
          </g>
        );
      case 'weapon_trident':
        return (
          <g>
            <path d="M32 32 V52 Q32 62 50 62 Q68 62 68 52 V32" fill="none" stroke="#53f0dc" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="50" y1="20" x2="50" y2="76" stroke="#53f0dc" strokeWidth="2.2" />
            <polygon points="50,14 46,24 54,24" fill="#c9fff8" />
            <polygon points="32,26 28,34 36,34" fill="#c9fff8" />
            <polygon points="68,26 64,34 72,34" fill="#c9fff8" />
            <circle cx="50" cy="50" r="2.4" fill="#ffffff" />
          </g>
        );

      // --- CLASSIC WEAPONS & DEFAULT ---
      default: {
        const isSpear = itemId === 'flint_spear';
        const isSword = itemId?.startsWith('sword_') ?? false;
        const isAxe = itemId?.startsWith('axe_') ?? false;
        if (isSpear) {
          return (
            <g>
              <polygon points="50,24 44,40 56,40" fill="none" stroke="#f0d9a6" strokeWidth="1.8" />
              <line x1="50" y1="40" x2="50" y2="74" stroke="#f0d9a6" strokeWidth="1.6" />
              <circle cx="50" cy="50" r="2.2" fill="#fff2cc" />
            </g>
          );
        }
        if (isSword) {
          return (
            <g>
              <polyline points="34,58 50,42 66,58" fill="none" stroke="#e6eef5" strokeWidth="2" strokeLinecap="round" />
              <line x1="30" y1="50" x2="40" y2="50" stroke="#f0c869" strokeWidth="1.8" />
              <line x1="60" y1="50" x2="70" y2="50" stroke="#f0c869" strokeWidth="1.8" />
              <circle cx="50" cy="50" r="2.2" fill="#ffffff" />
            </g>
          );
        }
        if (isAxe) {
          return (
            <g>
              <path d="M28 32 Q18 50 28 68 M72 32 Q82 50 72 68" fill="none" stroke="#f0c869" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="50" y1="36" x2="50" y2="64" stroke="#f5f0e6" strokeWidth="1.6" />
              <circle cx="50" cy="50" r="2.2" fill="#fff0c4" />
            </g>
          );
        }
        return (
          <g>
            <circle cx="50" cy="50" r="14" fill="none" stroke="#f5f0e6" strokeWidth="1.5" opacity="0.85" />
            <line x1="26" y1="50" x2="40" y2="50" stroke="#f5f0e6" strokeWidth="1.5" />
            <line x1="60" y1="50" x2="74" y2="50" stroke="#f5f0e6" strokeWidth="1.5" />
            <line x1="50" y1="26" x2="50" y2="40" stroke="#f5f0e6" strokeWidth="1.5" />
            <line x1="50" y1="60" x2="50" y2="74" stroke="#f5f0e6" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="2.2" fill="#f5f0e6" />
          </g>
        );
      }
    }
  };

  return (
    <div className="pointer-events-none relative flex items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="w-24 h-24 drop-shadow-[0_0_4px_rgba(0,0,0,0.92)]"
        aria-hidden="true"
      >
        {renderSvg()}
      </svg>
      <div className="absolute top-full mt-1 px-2 py-0.5 rounded bg-[rgba(18,16,13,0.78)] border border-[rgba(245,240,230,0.16)] text-[10px] tracking-wider uppercase text-[#F7DC88] font-medium whitespace-nowrap">
        Kucanie{weaponLabel ? ` · ${weaponLabel}` : ''}
      </div>
    </div>
  );
};
