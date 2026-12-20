import React from 'react';
import type { ItemId } from '../game/types';

interface ItemIconProps {
  itemId: ItemId;
  size?: number;
  lockId?: number;
  keyColor?: string;
}

export const ItemIcon: React.FC<ItemIconProps> = ({
  itemId,
  size = 34,
  lockId,
  keyColor,
}) => {
  const renderSvg = () => {
    switch (itemId) {
      case 'grass':
        return (
          <g>
            <path d="M16 28 Q14 17 8 9 Q15 14 17 28 Z" fill="#5e8f3b" />
            <path d="M16 28 Q17 14 16 5 Q20 14 19 28 Z" fill="#7cb04b" />
            <path d="M17 28 Q21 17 26 10 Q22 18 20 28 Z" fill="#4f7c33" />
          </g>
        );
      case 'pebble':
        return (
          <g>
            <ellipse cx="14" cy="20" rx="8" ry="5.5" fill="#9e988e" />
            <ellipse cx="13" cy="18.5" rx="4.5" ry="2.2" fill="#bdb7ac" />
            <ellipse cx="22" cy="15" rx="5.5" ry="4" fill="#827c73" />
            <ellipse cx="21" cy="13.8" rx="2.6" ry="1.5" fill="#a8a297" />
          </g>
        );
      case 'wood':
        return (
          <g>
            <rect x="6" y="13" width="20" height="10" rx="2" fill="#8f6137" />
            <rect x="6" y="13" width="20" height="3" fill="#a97647" />
            <ellipse cx="6.5" cy="18" rx="3" ry="5" fill="#d4a66a" stroke="#6c4625" strokeWidth="1.2" />
            <line x1="12" y1="18" x2="23" y2="18" stroke="#633f20" strokeWidth="1.2" />
          </g>
        );
      case 'stone':
        return (
          <g>
            <polygon points="6,23 9,11 19,8 27,15 24,25 11,26" fill="#7d7870" />
            <polygon points="9,11 19,8 22,16 12,18" fill="#9c968d" />
            <polygon points="12,18 22,16 24,25 11,26" fill="#64605a" />
          </g>
        );
      case 'coal':
        return (
          <g>
            <polygon points="6,23 9,11 18,7 26,14 25,24 12,26" fill="#23262b" />
            <polygon points="9,11 18,7 21,15 12,17" fill="#3a4048" />
            <polygon points="12,17 21,15 25,24 12,26" fill="#17191d" />
            <line x1="12" y1="12" x2="17" y2="10" stroke="#5b6470" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      case 'ore_copper':
        return (
          <g>
            <polygon points="6,23 10,10 21,8 27,17 22,25 10,25" fill="#756e65" />
            <polygon points="10,14 15,10 19,14 15,19" fill="#d47238" />
            <polygon points="18,17 23,14 25,20 19,22" fill="#c2622d" />
            <polygon points="12,13 15,11 17,13 14,15" fill="#f2ab78" />
          </g>
        );
      case 'ore_iron':
        return (
          <g>
            <polygon points="6,23 10,10 21,8 27,17 22,25 10,25" fill="#686663" />
            <polygon points="9,15 15,9 21,14 16,20" fill="#9eadb9" />
            <polygon points="17,18 23,14 25,21 19,23" fill="#82919d" />
            <polygon points="12,13 15,10.5 18,13 15,15" fill="#dce6ee" />
          </g>
        );
      case 'ore_gold':
        return (
          <g>
            <polygon points="6,23 10,10 21,8 27,17 22,25 10,25" fill="#736c61" />
            <polygon points="10,14 15,9.5 20,14 15,19" fill="#e5b83b" />
            <polygon points="17,18 22.5,14.5 24.5,20 19,22.5" fill="#c99a24" />
            <polygon points="12,13 15,11 17.5,13 14.5,15" fill="#ffea85" />
          </g>
        );
      case 'copper':
        return (
          <g>
            <polygon points="5,22 9,12 23,12 27,22" fill="#c96a34" />
            <polygon points="9,12 23,12 20,16 12,16" fill="#f0a672" />
            <polygon points="5,22 12,16 20,16 27,22" fill="#9e4d20" />
          </g>
        );
      case 'iron':
        return (
          <g>
            <polygon points="5,22 9,12 23,12 27,22" fill="#93a3b0" />
            <polygon points="9,12 23,12 20,16 12,16" fill="#dce6ee" />
            <polygon points="5,22 12,16 20,16 27,22" fill="#687682" />
          </g>
        );
      case 'gold':
        return (
          <g>
            <polygon points="5,22 9,12 23,12 27,22" fill="#dfb034" />
            <polygon points="9,12 23,12 20,16 12,16" fill="#ffe680" />
            <polygon points="5,22 12,16 20,16 27,22" fill="#bd8f1f" />
          </g>
        );
      case 'seeds':
      case 'seeds_gold':
      case 'seeds_rye': {
        const sCol =
          itemId === 'seeds_gold'
            ? ['#e5b83b', '#ffe67a', '#cf9c26']
            : itemId === 'seeds_rye'
            ? ['#8fa169', '#b2c48a', '#6d7e4d']
            : ['#c9a959', '#dfbf6a', '#b89546'];
        return (
          <g>
            <ellipse cx="11" cy="19" rx="2.6" ry="4.5" transform="rotate(-24 11 19)" fill={sCol[0]} />
            <ellipse cx="17" cy="14" rx="2.6" ry="4.5" transform="rotate(14 17 14)" fill={sCol[1]} />
            <ellipse cx="21" cy="21" rx="2.6" ry="4.5" transform="rotate(35 21 21)" fill={sCol[2]} />
          </g>
        );
      }
      case 'wheat':
      case 'wheat_gold':
      case 'wheat_rye': {
        const wCol =
          itemId === 'wheat_gold'
            ? { stem: '#d8a629', a: '#f2c43a', b: '#ffea80' }
            : itemId === 'wheat_rye'
            ? { stem: '#7f8c56', a: '#a69658', b: '#c4b472' }
            : { stem: '#c89e36', a: '#e8c352', b: '#f2d26b' };
        return (
          <g>
            <line x1="10" y1="27" x2="21" y2="8" stroke={wCol.stem} strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="16" cy="16" rx="2.2" ry="3.8" transform="rotate(-25 16 16)" fill={wCol.a} />
            <ellipse cx="20" cy="16" rx="2.2" ry="3.8" transform="rotate(35 20 16)" fill={wCol.b} />
            <ellipse cx="18" cy="12" rx="2.2" ry="3.8" transform="rotate(-25 18 12)" fill={wCol.b} />
            <ellipse cx="22" cy="12" rx="2.2" ry="3.8" transform="rotate(35 22 12)" fill={wCol.a} />
            <ellipse cx="21" cy="8" rx="2" ry="3.5" transform="rotate(15 21 8)" fill={wCol.b} />
          </g>
        );
      }
      case 'bread':
      case 'bread_gold':
      case 'bread_rye': {
        const bCol =
          itemId === 'bread_gold'
            ? { base: '#d99e28', top: '#f7ca54', score: '#9c6812' }
            : itemId === 'bread_rye'
            ? { base: '#6e4928', top: '#8c6038', score: '#3d2511' }
            : { base: '#c98b3e', top: '#dfa554', score: '#8a561e' };
        return (
          <g>
            <path d="M5 20 C5 12, 27 12, 27 20 C27 24, 24 25, 16 25 C8 25, 5 24, 5 20 Z" fill={bCol.base} />
            <path d="M7 18 C8 13, 24 13, 25 18 Z" fill={bCol.top} />
            <line x1="11" y1="15" x2="13" y2="18.5" stroke={bCol.score} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="16" y1="14.5" x2="18" y2="18.5" stroke={bCol.score} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="21" y1="15" x2="22.5" y2="18.5" stroke={bCol.score} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
      }
      case 'amber':
        return (
          <g>
            <polygon points="16,5 25,11 23,23 15,27 8,21 9,10" fill="#d97b1e" />
            <polygon points="16,5 25,11 19,17 9,10" fill="#f7a83b" />
            <polygon points="15,12 20,14 17,20 12,17" fill="#ffe188" opacity="0.7" />
          </g>
        );
      case 'pearl':
        return (
          <g>
            <circle cx="16" cy="16" r="9.5" fill="#e6e1d8" stroke="#b8b2a8" strokeWidth="1.2" />
            <circle cx="13" cy="12.5" r="3.4" fill="#ffffff" opacity="0.92" />
            <circle cx="19.5" cy="19.5" r="2.2" fill="#d1dde6" opacity="0.6" />
          </g>
        );
      case 'ancient_coin':
        return (
          <g>
            <circle cx="16" cy="16" r="10.5" fill="#d4a024" stroke="#f7d560" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="7" fill="none" stroke="#9c7012" strokeWidth="1.2" />
            <polygon points="16,10.5 19,16 16,21.5 13,16" fill="#ffe885" />
          </g>
        );
      case 'bone':
        return (
          <g>
            <line x1="9" y1="23" x2="23" y2="9" stroke="#e4ddd0" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="8" cy="21" r="2.8" fill="#efe9dd" />
            <circle cx="11" cy="24" r="2.8" fill="#efe9dd" />
            <circle cx="21" cy="8" r="2.8" fill="#efe9dd" />
            <circle cx="24" cy="11" r="2.8" fill="#efe9dd" />
          </g>
        );
      case 'fish':
      case 'fish_perch':
      case 'fish_carp':
      case 'fish_pike':
      case 'fish_herring':
      case 'fish_cod':
      case 'fish_tuna': {
        const pal: Record<
          string,
          { body: string; belly: string; fin: string; stripe?: string; rx: number; ry: number }
        > = {
          fish: { body: '#6b9eb3', belly: '#a8ccd9', fin: '#528296', rx: 10.5, ry: 6 },
          fish_perch: {
            body: '#6f914c',
            belly: '#cfe0a8',
            fin: '#d46a3e',
            stripe: '#3e542a',
            rx: 10,
            ry: 6.2,
          },
          fish_carp: {
            body: '#d69738',
            belly: '#f5d996',
            fin: '#b56e24',
            rx: 10.2,
            ry: 7,
          },
          fish_pike: {
            body: '#3b7d58',
            belly: '#b5d6be',
            fin: '#2a593f',
            stripe: '#8ab895',
            rx: 11.8,
            ry: 4.5,
          },
          fish_herring: {
            body: '#95b9cc',
            belly: '#e2eff5',
            fin: '#6a8ea3',
            rx: 10.5,
            ry: 4.8,
          },
          fish_cod: {
            body: '#4e7b9e',
            belly: '#c5dbe8',
            fin: '#385c78',
            stripe: '#7fa7c4',
            rx: 10.6,
            ry: 6.2,
          },
          fish_tuna: {
            body: '#2a4a7a',
            belly: '#b8cbe0',
            fin: '#e8b93c',
            rx: 11,
            ry: 6.8,
          },
        };
        const f = pal[itemId];
        return (
          <g>
            <polygon points="7,16 2,10.5 3.5,16 2,21.5" fill={f.fin} />
            <polygon points="13,10.5 18,7 19,11" fill={f.fin} />
            <ellipse cx="16.8" cy="16" rx={f.rx} ry={f.ry} fill={f.body} />
            <path d="M9.5 17.2 Q16.8 21.8 25 17.2" fill={f.belly} opacity="0.88" />
            {f.stripe && (
              <g stroke={f.stripe} strokeWidth="1.2" opacity="0.65" strokeLinecap="round">
                <line x1="12" y1="12.5" x2="11.5" y2="16" />
                <line x1="15.5" y1="12" x2="15" y2="16.2" />
                <line x1="19" y1="12.4" x2="18.5" y2="16" />
              </g>
            )}
            <circle cx="23.2" cy="14.6" r="1.35" fill="#182229" />
            <circle cx="23.6" cy="14.2" r="0.4" fill="#ffffff" />
          </g>
        );
      }
      case 'hatchet':
      case 'axe_stone':
      case 'axe_copper':
      case 'axe_iron': {
        const colors: Record<string, { main: string; edge: string }> = {
          hatchet: { main: '#9b948a', edge: '#bab3a8' },
          axe_stone: { main: '#7e7870', edge: '#a6a097' },
          axe_copper: { main: '#c96a34', edge: '#f0a672' },
          axe_iron: { main: '#93a3b0', edge: '#d8e4ed' },
        };
        const c = colors[itemId];
        return (
          <g>
            <line x1="8" y1="26" x2="22" y2="10" stroke="#8f6137" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d={
                itemId === 'hatchet'
                  ? 'M18 8 L26 11 L24 18 L17 14 Z'
                  : 'M15 7 C21 5, 27 9, 27 17 L19 19 L16 12 Z'
              }
              fill={c.main}
            />
            <path
              d={
                itemId === 'hatchet'
                  ? 'M25 11 L26.5 11.5 L24.5 18 L23 17.4 Z'
                  : 'M24.5 9.5 C26.8 11.8, 27.4 14.4, 27 17 L24.8 17.5 C25.2 14.8, 24.6 12.2, 23 10.6 Z'
              }
              fill={c.edge}
            />
          </g>
        );
      }
      case 'pick_starter':
      case 'pick_stone':
      case 'pick_copper':
      case 'pick_iron': {
        const colors: Record<string, { main: string; edge: string }> = {
          pick_starter: { main: '#9b948a', edge: '#bab3a8' },
          pick_stone: { main: '#7e7870', edge: '#a6a097' },
          pick_copper: { main: '#c96a34', edge: '#f0a672' },
          pick_iron: { main: '#93a3b0', edge: '#d8e4ed' },
        };
        const c = colors[itemId];
        return (
          <g>
            <line x1="8" y1="26" x2="22" y2="11" stroke="#8f6137" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M9 10 C15 5, 24 7, 27 17 L23.5 18 C21.5 12, 16 10, 11 13 Z"
              fill={c.main}
            />
            <path
              d="M9 10 L11 13 L13 11.5 L11 9 Z M25 14 L27 17 L23.5 18 L23 15.5 Z"
              fill={c.edge}
            />
          </g>
        );
      }
      case 'sword_stone':
      case 'sword_copper':
      case 'sword_iron':
      case 'sword_gold': {
        const sPal: Record<string, { blade: string; edge: string; guard: string }> = {
          sword_stone: { blade: '#7d776f', edge: '#b5afa6', guard: '#6b4725' },
          sword_copper: { blade: '#c96a34', edge: '#f2ad7a', guard: '#8d6239' },
          sword_iron: { blade: '#95a5b3', edge: '#e4eef7', guard: '#e5b83b' },
          sword_gold: { blade: '#dfb034', edge: '#fff099', guard: '#9c6c3b' },
        };
        const sc = sPal[itemId];
        return (
          <g>
            <line x1="6.5" y1="25.5" x2="11.5" y2="20.5" stroke="#7d5029" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="6" cy="26" r="2" fill={sc.guard} />
            <line x1="8.5" y1="17.5" x2="14.5" y2="23.5" stroke={sc.guard} strokeWidth="2.6" strokeLinecap="round" />
            <polygon points="11.5,20.5 24,6 26,8 13.5,22.5" fill={sc.blade} />
            <line x1="12.5" y1="19.5" x2="25" y2="7" stroke={sc.edge} strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      }
      case 'hoe':
        return (
          <g>
            <line x1="8" y1="26" x2="22" y2="10" stroke="#8f6137" strokeWidth="3" strokeLinecap="round" />
            <path d="M16 7 L26 11 L24 14.5 L18 12 L15 10 Z" fill="#8b847b" />
            <line x1="25.5" y1="11" x2="23.8" y2="14.5" stroke="#bfb8ae" strokeWidth="1.4" />
          </g>
        );
      case 'fishing_rod':
        return (
          <g>
            <path d="M7 27 Q14 14 24 7" stroke="#9b6c3e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M24 7 L25 22" stroke="#e8e4d8" strokeWidth="1.2" fill="none" />
            <circle cx="25" cy="23.5" r="2.6" fill="#e25241" />
            <path d="M22.5 23.5 A2.6 2.6 0 0 0 27.5 23.5 Z" fill="#f5f0e6" />
          </g>
        );
      case 'glass':
        return (
          <g>
            <rect x="6" y="6" width="20" height="20" rx="2" fill="#9ed4e6" fillOpacity="0.45" stroke="#c8edf8" strokeWidth="1.8" />
            <line x1="16" y1="6" x2="16" y2="26" stroke="#855a34" strokeWidth="1.5" />
            <line x1="6" y1="16" x2="26" y2="16" stroke="#855a34" strokeWidth="1.5" />
            <line x1="9" y1="13" x2="13" y2="9" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <line x1="19" y1="23" x2="23" y2="19" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
          </g>
        );
      case 'chest':
      case 'chest_copper':
      case 'chest_iron': {
        const pal =
          itemId === 'chest_iron'
            ? { body: '#515a63', lid: '#68737e', seam: '#30363c', band: '#9aa7b4', clasp: '#f2ca52' }
            : itemId === 'chest_copper'
            ? { body: '#6e4526', lid: '#875731', seam: '#3f2512', band: '#cf6f39', clasp: '#f2ca52' }
            : { body: '#8f5e32', lid: '#a87240', seam: '#523318', band: '#4f565d', clasp: '#ecc044' };
        return (
          <g>
            <rect x="4.5" y="13" width="23" height="13" rx="1.5" fill={pal.body} />
            <path d="M4.5 13 C4.5 7.8, 27.5 7.8, 27.5 13 Z" fill={pal.lid} />
            <rect x="4.5" y="12.5" width="23" height="2" fill={pal.seam} />
            <rect x="8.5" y="9.8" width="2.6" height="16.2" fill={pal.band} />
            <rect x="20.9" y="9.8" width="2.6" height="16.2" fill={pal.band} />
            {itemId !== 'chest' && (
              <>
                <rect x="4.5" y="13" width="2" height="13" fill={pal.band} opacity="0.85" />
                <rect x="25.5" y="13" width="2" height="13" fill={pal.band} opacity="0.85" />
              </>
            )}
            <rect x="13.8" y="11.8" width="4.4" height="5.4" rx="0.8" fill={pal.clasp} />
          </g>
        );
      }
      case 'lantern':
        return (
          <g>
            <circle cx="16" cy="5.5" r="2" fill="none" stroke="#ecc044" strokeWidth="1.5" />
            <polygon points="8,12 16,6.5 24,12" fill="#c96c37" />
            <rect x="10" y="12" width="12" height="2" fill="#ecc044" />
            <rect x="11.5" y="14" width="9" height="10" rx="1" fill="#ffe082" />
            <rect x="13.5" y="16" width="5" height="6" rx="1" fill="#fff6cc" />
            <line x1="11.5" y1="14" x2="11.5" y2="24" stroke="#c96c37" strokeWidth="1.6" />
            <line x1="20.5" y1="14" x2="20.5" y2="24" stroke="#c96c37" strokeWidth="1.6" />
            <rect x="10" y="24" width="12" height="2" fill="#ecc044" />
            <rect x="8.5" y="26" width="15" height="2.5" rx="0.8" fill="#c96c37" />
          </g>
        );
      case 'campfire':
        return (
          <g>
            <ellipse cx="16" cy="24" rx="10" ry="3.5" fill="#4f4a44" />
            <circle cx="9.5" cy="24.5" r="2.2" fill="#7d776f" />
            <circle cx="14" cy="25.5" r="2.3" fill="#68625b" />
            <circle cx="18.5" cy="25.5" r="2.2" fill="#7d776f" />
            <circle cx="22.5" cy="24.5" r="2.1" fill="#68625b" />
            <line x1="8.5" y1="23" x2="23.5" y2="18.5" stroke="#7d4f28" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="23.5" y1="23" x2="8.5" y2="18.5" stroke="#633c1b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M16 5 C20 10, 22 14, 19.5 19.5 C18 22, 14 22, 12.5 19.5 C10 14, 12 10, 16 5 Z" fill="#ff7b24" />
            <path d="M16 10 C18.2 13, 19 15.5, 17.5 19 C16.8 20.5, 15.2 20.5, 14.5 19 C13 15.5, 13.8 13, 16 10 Z" fill="#ffe066" />
          </g>
        );
      case 'workbench':
        return (
          <g>
            <rect x="6" y="15" width="3" height="12" fill="#6b4725" />
            <rect x="23" y="15" width="3" height="12" fill="#6b4725" />
            <rect x="8" y="21" width="16" height="2.2" fill="#7d542d" />
            <rect x="4" y="12" width="24" height="4" rx="1" fill="#a87544" />
            <rect x="7" y="9" width="7" height="3" rx="0.5" fill="#4f8eb8" />
            <line x1="18" y1="10" x2="25" y2="12" stroke="#6b4725" strokeWidth="1.8" />
            <rect x="22" y="7.5" width="4.5" height="3.5" rx="0.5" fill="#6d7882" />
          </g>
        );
      case 'furnace':
        return (
          <g>
            <rect x="13" y="4" width="6" height="7" fill="#78736b" />
            <rect x="7" y="10" width="18" height="15" rx="1.5" fill="#827c73" />
            <rect x="5.5" y="24" width="21" height="3.5" rx="1" fill="#57534d" />
            <path d="M11.5 24 L11.5 17 C11.5 14, 20.5 14, 20.5 17 L20.5 24 Z" fill="#2c241e" />
            <path d="M12.8 24 L12.8 18.5 C12.8 16.5, 19.2 16.5, 19.2 18.5 L19.2 24 Z" fill="#ff7d26" />
            <ellipse cx="16" cy="21" rx="2" ry="2.2" fill="#ffd25e" />
          </g>
        );
      case 'anvil':
        return (
          <g>
            <rect x="9" y="20" width="14" height="7" rx="1" fill="#7b522c" />
            <rect x="9" y="21.5" width="14" height="1.8" fill="#4e565e" />
            <rect x="11" y="15" width="10" height="5" fill="#464f57" />
            <path d="M6 11 L21 11 L27 13.5 L20 16 L8 16 Z" fill="#6b7782" />
            <rect x="7.5" y="10.5" width="12.5" height="2" fill="#95a4b0" />
          </g>
        );
      case 'boatyard':
        return (
          <g>
            <rect x="4" y="21" width="24" height="5" rx="1" fill="#7d5129" />
            <rect x="6" y="13" width="3" height="10" fill="#5e3a1a" />
            <rect x="23" y="13" width="3" height="10" fill="#5e3a1a" />
            <path d="M9 17 L16 11 L23 17 Z" fill="#a87644" />
            <polygon points="15,6 21,9 15,12" fill="#e5b83b" />
          </g>
        );
      case 'boat':
        return (
          <g>
            <path d="M5 17 L27 17 L24 24 L8 24 Z" fill="#8f5c2e" />
            <rect x="7" y="15" width="18" height="2.4" rx="0.8" fill="#b37f4c" />
            <line x1="16" y1="6" x2="16" y2="16" stroke="#633d1c" strokeWidth="2" />
            <polygon points="16,6 24,13 16,14" fill="#f0e8d6" />
            <path d="M4 25 Q10 23 16 25 Q22 27 28 25" fill="none" stroke="#5eb4d6" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'key':
        return (
          <g>
            <circle cx="11" cy="16" r="5.5" fill="none" stroke="#eec044" strokeWidth="3" />
            <line x1="16" y1="16" x2="28" y2="16" stroke="#eec044" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="22.5" y1="16" x2="22.5" y2="21" stroke="#d4a024" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="26.5" y1="16" x2="26.5" y2="20" stroke="#d4a024" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'leather':
        return (
          <g>
            <path d="M8 7 Q16 10 24 7 L26 14 L23 19 L25 25 Q16 23 7 25 L9 19 L6 14 Z" fill="#9c5b31" stroke="#63361a" strokeWidth="1.2" />
            <path d="M11 11 Q16 13 21 11 L20 21 Q16 20 12 21 Z" fill="#b87142" opacity="0.65" />
          </g>
        );
      case 'berries':
        return (
          <g>
            <path d="M10 12 Q16 6 22 10 Q18 14 10 12 Z" fill="#598c3e" />
            <circle cx="12" cy="18" r="4.5" fill="#7c285e" />
            <circle cx="20" cy="17" r="4.5" fill="#993274" />
            <circle cx="16" cy="22" r="4.6" fill="#681f4e" />
            <circle cx="10.8" cy="16.8" r="1.2" fill="#d98fc0" opacity="0.85" />
            <circle cx="18.8" cy="15.8" r="1.2" fill="#e6a6d1" opacity="0.85" />
            <circle cx="14.8" cy="20.8" r="1.2" fill="#d98fc0" opacity="0.75" />
          </g>
        );
      case 'herbs':
        return (
          <g>
            <path d="M16 26 L16 11" stroke="#538036" strokeWidth="2" strokeLinecap="round" />
            <path d="M16 22 Q9 19 8 12 Q14 13 16 19 Z" fill="#6ea644" />
            <path d="M16 20 Q23 17 24 10 Q18 11 16 17 Z" fill="#82bc54" />
            <path d="M16 13 Q12 6 16 4 Q20 6 16 13 Z" fill="#93cf63" />
            <circle cx="11" cy="11" r="1.6" fill="#e6c453" />
            <circle cx="21" cy="9.5" r="1.6" fill="#e6c453" />
          </g>
        );
      case 'mushroom':
        return (
          <g>
            <rect x="13" y="16" width="6" height="10" rx="2.5" fill="#e8decb" />
            <path d="M6 17 C6 8, 26 8, 26 17 Z" fill="#9c5430" />
            <path d="M8 16 C9 10, 23 10, 24 16 Z" fill="#b8693e" />
            <circle cx="12" cy="13" r="1.4" fill="#f5e6c8" opacity="0.85" />
            <circle cx="19" cy="11.5" r="1.2" fill="#f5e6c8" opacity="0.85" />
            <circle cx="21" cy="14.8" r="1" fill="#f5e6c8" opacity="0.75" />
          </g>
        );
      case 'honey':
        return (
          <g>
            <rect x="8.5" y="10" width="15" height="16" rx="4" fill="#d98b1e" stroke="#8f530b" strokeWidth="1.2" />
            <rect x="10" y="7" width="12" height="4" rx="1.5" fill="#f5e6c8" stroke="#b39a74" strokeWidth="1" />
            <path d="M10 14 Q16 17 22 14 L22 23 Q16 25 10 23 Z" fill="#f5b32e" />
            <ellipse cx="13" cy="18" rx="1.5" ry="3" fill="#ffe17a" opacity="0.75" />
          </g>
        );
      case 'raw_meat':
        return (
          <g>
            <path d="M6 18 C6 10, 18 7, 25 12 C28 15, 25 24, 16 25 C9 25, 6 22, 6 18 Z" fill="#c44741" />
            <path d="M8 17 C9 12, 17 10, 22 13 C24 15, 22 21, 16 22 C11 22, 8 20, 8 17 Z" fill="#db655e" />
            <circle cx="14" cy="16" r="2.8" fill="#f5ebe1" />
            <circle cx="14" cy="16" r="1.2" fill="#d4c5b8" />
          </g>
        );
      case 'cooked_meat':
        return (
          <g>
            <path d="M6 18 C6 10, 18 7, 25 12 C28 15, 25 24, 16 25 C9 25, 6 22, 6 18 Z" fill="#7d3b1e" />
            <path d="M8 17 C9 12, 17 10, 22 13 C24 15, 22 21, 16 22 C11 22, 8 20, 8 17 Z" fill="#a6562e" />
            <line x1="11" y1="13" x2="18" y2="20" stroke="#4d210d" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="15" y1="11.5" x2="21.5" y2="18" stroke="#4d210d" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="13.5" cy="16.5" r="2.2" fill="#f0d9bc" />
          </g>
        );
      case 'mushroom_stew':
        return (
          <g>
            <path d="M5 15 L27 15 C27 23, 22 26, 16 26 C10 26, 5 23, 5 15 Z" fill="#7d4f28" />
            <ellipse cx="16" cy="15" rx="11" ry="3.4" fill="#c9803c" />
            <circle cx="13" cy="14.5" r="1.8" fill="#a85a32" />
            <circle cx="19" cy="15.2" r="1.6" fill="#e8decb" />
            <path d="M12 10 Q11 7 13 5" stroke="#e8e2d8" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M19 10 Q18 7 20 5" stroke="#e8e2d8" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.7" />
          </g>
        );
      case 'herbal_tea':
        return (
          <g>
            <path d="M9 13 L21 13 L20 24 C20 25.5, 10 25.5, 10 24 Z" fill="#8f6742" />
            <path d="M21 15 C25 15, 25 21, 20.5 21" fill="none" stroke="#8f6742" strokeWidth="2.2" />
            <ellipse cx="15" cy="13" rx="6" ry="2.2" fill="#78b85c" />
            <path d="M13 9 Q12 6.5 14 4.5" stroke="#e8e2d8" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.75" />
            <path d="M17 9.5 Q16 7 18 5" stroke="#e8e2d8" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.75" />
          </g>
        );
      case 'bandage':
        return (
          <g>
            <rect x="6" y="11.5" width="20" height="9" rx="3.5" transform="rotate(-24 16 16)" fill="#ebe3d5" stroke="#bfb39f" strokeWidth="1.2" />
            <rect x="12.5" y="12.5" width="7" height="7" rx="1" transform="rotate(-24 16 16)" fill="#f7f2ea" stroke="#d1c7b6" strokeWidth="1" />
            <line x1="16" y1="13.5" x2="16" y2="18.5" stroke="#c94b42" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="13.5" y1="16" x2="18.5" y2="16" stroke="#c94b42" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'water_flask':
        return (
          <g>
            <rect x="13.5" y="5" width="5" height="4" rx="1" fill="#8f6137" />
            <path d="M12.5 9 L19.5 9 L24 15 C26 20, 23 26.5, 16 26.5 C9 26.5, 6 20, 8 15 Z" fill="#6b4423" stroke="#4a2e16" strokeWidth="1.2" />
            <path d="M10 16 C12 22, 20 22, 22 16" fill="none" stroke="#4ea6d1" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="16" cy="18.5" r="2.2" fill="#7fd0f5" opacity="0.85" />
          </g>
        );
      case 'bow':
        return (
          <g>
            <path d="M10 5 C23 9, 23 23, 10 27" fill="none" stroke="#8f5d32" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="5.5" x2="10" y2="26.5" stroke="#dfd8c8" strokeWidth="1.3" />
            <line x1="7" y1="16" x2="25" y2="16" stroke="#b5834d" strokeWidth="1.8" strokeLinecap="round" />
            <polygon points="27,16 22.5,13.5 22.5,18.5" fill="#9daab5" />
          </g>
        );
      case 'arrow':
        return (
          <g>
            <line x1="7" y1="25" x2="23" y2="9" stroke="#a67442" strokeWidth="2.4" strokeLinecap="round" />
            <polygon points="26,6 20,8 24,12" fill="#9daab5" />
            <line x1="7" y1="25" x2="5.5" y2="22" stroke="#d95b4a" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="25" x2="10" y2="26.5" stroke="#d95b4a" strokeWidth="2" strokeLinecap="round" />
          </g>
        );
      case 'torch':
        return (
          <g>
            <line x1="9" y1="26" x2="19" y2="13" stroke="#7d4f28" strokeWidth="3.6" strokeLinecap="round" />
            <rect x="16.5" y="11" width="5" height="4" rx="1" transform="rotate(-38 19 13)" fill="#4a443d" />
            <path d="M21 5 C24.5 7.5, 25 11.5, 22 14 C19.5 15.5, 17 13, 17.5 10.5 C18 8, 19.5 6.5, 21 5 Z" fill="#ff7b24" />
            <path d="M20.8 8 C22.5 9.5, 22.5 11.8, 21 13 C19.8 13.8, 18.8 12.2, 19.2 10.6 Z" fill="#ffe066" />
          </g>
        );
      case 'standing_torch':
        return (
          <g>
            <rect x="14.2" y="13" width="3.6" height="14.5" rx="1" fill="#7d4f28" />
            <rect x="11" y="25.5" width="10" height="2.5" rx="1" fill="#5e3a1a" />
            <rect x="12.5" y="11" width="7" height="3.2" rx="1" fill="#4f4a44" />
            <path d="M16 3.5 C19.5 7, 20.5 10, 18 12.5 C16.8 13.5, 15.2 13.5, 14 12.5 C11.5 10, 12.5 7, 16 3.5 Z" fill="#ff7b24" />
            <path d="M16 6.8 C17.6 8.8, 18 10.5, 16.8 11.8 C16.3 12.4, 15.7 12.4, 15.2 11.8 C14 10.5, 14.4 8.8, 16 6.8 Z" fill="#ffe066" />
          </g>
        );
      case 'armor_leather':
        return (
          <g>
            <path d="M8 7 L12 6 L14 9 L18 9 L20 6 L24 7 L26 13 L22 15 L22 25 L10 25 L10 15 L6 13 Z" fill="#8c512b" stroke="#542e16" strokeWidth="1.2" />
            <line x1="16" y1="9" x2="16" y2="25" stroke="#542e16" strokeWidth="1.4" />
            <rect x="10" y="19" width="12" height="2.4" fill="#c99e44" />
          </g>
        );
      case 'armor_iron':
        return (
          <g>
            <path d="M7.5 7 L12 5.5 L14 9 L18 9 L20 5.5 L24.5 7 L27 13 L22.5 15 L22.5 25.5 L9.5 25.5 L9.5 15 L5 13 Z" fill="#7d8d9b" stroke="#47525c" strokeWidth="1.2" />
            <path d="M10 11 L22 11 L21 19 L11 19 Z" fill="#a8b7c4" opacity="0.65" />
            <rect x="9.5" y="19.5" width="13" height="2.4" fill="#e5b83b" />
          </g>
        );
      case 'bed':
        return (
          <g>
            <rect x="5" y="15" width="22" height="9" rx="1.5" fill="#7d4f28" />
            <rect x="5" y="11" width="3" height="14" rx="1" fill="#633c1b" />
            <rect x="24" y="16" width="3" height="9" rx="1" fill="#633c1b" />
            <rect x="8" y="14" width="6" height="4" rx="1.5" fill="#f0e8d8" />
            <rect x="12" y="14.5" width="12" height="5.5" rx="1" fill="#b3493b" />
          </g>
        );
      case 'rain_barrel':
        return (
          <g>
            <ellipse cx="16" cy="9" rx="8" ry="2.8" fill="#5e3a1a" />
            <ellipse cx="16" cy="9" rx="6.2" ry="1.8" fill="#4fa6d1" />
            <path d="M8 9 L7 17 C7 22, 8.5 26, 16 26 C23.5 26, 25 22, 25 17 L24 9 Z" fill="#8f5d32" />
            <path d="M7.4 13.5 Q16 15.2 24.6 13.5" fill="none" stroke="#75838f" strokeWidth="2" />
            <path d="M7.6 20.5 Q16 22.2 24.4 20.5" fill="none" stroke="#75838f" strokeWidth="2" />
          </g>
        );
      case 'beehive':
        return (
          <g>
            <rect x="10" y="22" width="12" height="5" fill="#6b4423" />
            <polygon points="7,12 16,6 25,12" fill="#9c6b3b" />
            <rect x="8.5" y="12" width="15" height="11" rx="1.2" fill="#c99449" />
            <line x1="8.5" y1="16" x2="23.5" y2="16" stroke="#8f5d24" strokeWidth="1.2" />
            <rect x="13" y="19" width="6" height="3" rx="1" fill="#2e2114" />
            <circle cx="22" cy="8.5" r="1.5" fill="#f2c43a" />
          </g>
        );
      case 'cooked_fish':
        return (
          <g>
            <polygon points="7,16 2,10.5 3.8,16 2,21.5" fill="#9c4b1e" />
            <polygon points="13,10.5 18,7 19,11" fill="#9c4b1e" />
            <ellipse cx="16.8" cy="16" rx="10.5" ry="6" fill="#b86228" />
            <path d="M9 17.4 Q16.8 21.8 25 17.4" fill="#dfa056" opacity="0.9" />
            <line x1="12" y1="12.5" x2="14.5" y2="18.2" stroke="#52230a" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="16" y1="12" x2="18.5" y2="18.4" stroke="#52230a" strokeWidth="1.4" strokeLinecap="round" />
            <line x1="20" y1="12.6" x2="22" y2="17.8" stroke="#52230a" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="23.4" cy="14.6" r="1.2" fill="#3a1907" />
          </g>
        );
      case 'armor_fur':
        return (
          <g>
            <path d="M7.5 8 L12 6 L14 9 L18 9 L20 6 L24.5 8 L27 14 L22.5 16 L22.5 26 L9.5 26 L9.5 16 L5 14 Z" fill="#706256" stroke="#423830" strokeWidth="1.2" />
            <path d="M10.5 6.5 Q16 11.5 21.5 6.5 L23 9.5 Q16 13.5 9 9.5 Z" fill="#e6ddd1" />
            <line x1="16" y1="10.5" x2="16" y2="26" stroke="#4f341d" strokeWidth="1.8" />
            <rect x="9.5" y="19.5" width="13" height="2.4" fill="#5e3d22" />
            <rect x="9.5" y="24" width="13" height="2.2" fill="#dcd2c4" />
          </g>
        );
      case 'desert_cloak':
        return (
          <g>
            <path d="M11 6 Q16 3.5 21 6 L26 25 L6 25 Z" fill="#cfa257" stroke="#8c6326" strokeWidth="1.2" />
            <path d="M12.5 7 Q16 10.5 19.5 7 L19 12 Q16 14 13 12 Z" fill="#9c6f2d" />
            <path d="M9 17 Q16 19.5 23 17 L24.5 25 L7.5 25 Z" fill="#e3be78" opacity="0.8" />
            <circle cx="16" cy="12.5" r="1.8" fill="#e5b83b" />
          </g>
        );
      case 'tailor':
        return (
          <g>
            <rect x="5" y="16" width="3" height="11" fill="#6b4725" />
            <rect x="24" y="16" width="3" height="11" fill="#6b4725" />
            <rect x="4" y="13" width="24" height="3.8" rx="1" fill="#a87544" />
            <path d="M8 13 L17 13 L18 21 L9 21 Z" fill="#3e6f9c" />
            <rect x="19" y="8.5" width="5" height="4.5" rx="1" fill="#c95449" />
            <rect x="21" y="6.5" width="1.2" height="2" fill="#e5b83b" />
            <circle cx="12" cy="9.5" r="2.2" fill="none" stroke="#c5cfd6" strokeWidth="1.4" />
            <line x1="13.5" y1="11" x2="17" y2="12.5" stroke="#c5cfd6" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        );
      case 'spike_trap':
        return (
          <g>
            <rect x="5" y="21" width="22" height="5" rx="1" fill="#7d5129" />
            <polygon points="8,21 11,9 14,21" fill="#c9bfa9" />
            <polygon points="13,21 16,7 19,21" fill="#dfd6c3" />
            <polygon points="18,21 21,9 24,21" fill="#c9bfa9" />
            <line x1="9" y1="23.5" x2="23" y2="23.5" stroke="#523318" strokeWidth="1.5" />
          </g>
        );
      case 'jerky':
        return (
          <g>
            <path d="M9 7 C13 6, 15 11, 13 17 C11 22, 13 25, 10 27 L7 25 C8 21, 7 15, 9 7 Z" fill="#7a3220" stroke="#471a0e" strokeWidth="1.1" />
            <path d="M16 6 C21 5, 23 11, 21 17 C19 22, 21 26, 17 27 L14.5 25 C16 20, 15 13, 16 6 Z" fill="#8f3d28" stroke="#471a0e" strokeWidth="1.1" />
            <line x1="10" y1="11" x2="11.5" y2="20" stroke="#ba6b52" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="18" y1="10" x2="18.8" y2="21" stroke="#ba6b52" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      case 'spyglass':
        return (
          <g>
            <line x1="7" y1="25" x2="23" y2="9" stroke="#c9953c" strokeWidth="5.4" strokeLinecap="round" />
            <line x1="11" y1="21" x2="22" y2="10" stroke="#7d4f28" strokeWidth="4.6" strokeLinecap="round" />
            <line x1="18" y1="14" x2="24.5" y2="7.5" stroke="#e5b84b" strokeWidth="6" strokeLinecap="round" />
            <circle cx="24.8" cy="7.2" r="2.4" fill="#8fd6f2" stroke="#e5b84b" strokeWidth="1" />
          </g>
        );
      case 'ward_brazier':
        return (
          <g>
            <rect x="11" y="23" width="10" height="4" rx="1" fill="#636970" />
            <rect x="13" y="16" width="6" height="7" fill="#525860" />
            <path d="M8 12 L24 12 L21 17 L11 17 Z" fill="#b87638" stroke="#6e4219" strokeWidth="1.1" />
            <path d="M16 4 C19.5 7.5, 20.5 10.5, 18 12.5 L14 12.5 C11.5 10.5, 12.5 7.5, 16 4 Z" fill="#ff7d24" />
            <path d="M16 7.2 C17.6 9, 18 11, 16.5 12.2 L15.5 12.2 C14 11, 14.4 9, 16 7.2 Z" fill="#ffe16b" />
          </g>
        );
      case 'fish_trap':
        return (
          <g>
            <ellipse cx="16" cy="17" rx="10.5" ry="6.2" fill="#9c753d" stroke="#5e411c" strokeWidth="1.3" />
            <ellipse cx="10.5" cy="17" rx="3.4" ry="5.5" fill="#4f3617" />
            <line x1="14" y1="11.2" x2="14" y2="22.8" stroke="#6e4d23" strokeWidth="1.2" />
            <line x1="19" y1="11.6" x2="19" y2="22.4" stroke="#6e4d23" strokeWidth="1.2" />
            <circle cx="22.5" cy="8.5" r="2.5" fill="#cbb482" stroke="#755a30" strokeWidth="1" />
            <line x1="21.5" y1="10.8" x2="20" y2="13" stroke="#cbb482" strokeWidth="1.1" />
          </g>
        );
      case 'drying_rack':
        return (
          <g>
            <rect x="6" y="7" width="2.6" height="20" rx="1" fill="#754a24" />
            <rect x="23.4" y="7" width="2.6" height="20" rx="1" fill="#754a24" />
            <rect x="4.5" y="7" width="23" height="2.8" rx="1" fill="#5e3a1a" />
            <path d="M11 10 L14 10 L13.5 19 L10.5 19 Z" fill="#a84438" />
            <path d="M17.5 10 L20.5 10 L20 19 L17 19 Z" fill="#6e3222" />
          </g>
        );
      case 'paraglider':
        return (
          <g>
            <path d="M4 13 Q16 4 28 13 L25 16 Q16 10 7 16 Z" fill="#d96b43" stroke="#8f3c1e" strokeWidth="1.2" />
            <path d="M10 12 Q16 7 22 12 L20.5 14.5 Q16 11 11.5 14.5 Z" fill="#f2b84b" />
            <line x1="7" y1="15.5" x2="15" y2="25" stroke="#dfd6c5" strokeWidth="1.2" />
            <line x1="12" y1="13.5" x2="15.5" y2="25" stroke="#dfd6c5" strokeWidth="1.1" />
            <line x1="20" y1="13.5" x2="16.5" y2="25" stroke="#dfd6c5" strokeWidth="1.1" />
            <line x1="25" y1="15.5" x2="17" y2="25" stroke="#dfd6c5" strokeWidth="1.2" />
            <line x1="12" y1="25.5" x2="20" y2="25.5" stroke="#7d4f28" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'milk':
        return (
          <g>
            <rect x="13" y="5" width="6" height="3" rx="1" fill="#c98c54" />
            <path d="M12.5 8 L19.5 8 L22.5 14 L22.5 24 C22.5 26, 21 27, 16 27 C11 27, 9.5 26, 9.5 24 L9.5 14 Z" fill="#ebe5da" stroke="#b8afa0" strokeWidth="1.2" />
            <path d="M10.5 15 Q16 17 21.5 15 L21.5 24 C21.5 25.5, 19.5 26, 16 26 C12.5 26, 10.5 25.5, 10.5 24 Z" fill="#ffffff" />
            <rect x="12" y="18" width="8" height="4" rx="1" fill="#5e96ba" opacity="0.8" />
          </g>
        );
      case 'wool':
        return (
          <g>
            <circle cx="12" cy="14" r="5.5" fill="#f2ece1" />
            <circle cx="20" cy="14" r="5.5" fill="#ede6d9" />
            <circle cx="16" cy="11" r="6" fill="#faf6ee" />
            <circle cx="11" cy="20" r="5" fill="#e5ddd0" />
            <circle cx="21" cy="20" r="5" fill="#e5ddd0" />
            <circle cx="16" cy="20.5" r="5.8" fill="#f5efe4" />
            <path d="M10 18 Q16 20 22 18" fill="none" stroke="#c96e4b" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        );
      case 'egg':
        return (
          <g>
            <path d="M16 5 C21 5, 24 14, 24 19 C24 24.5, 20.5 27.5, 16 27.5 C11.5 27.5, 8 24.5, 8 19 C8 14, 11 5, 16 5 Z" fill="#efe6d5" stroke="#c9bea8" strokeWidth="1.2" />
            <ellipse cx="13.5" cy="12" rx="2" ry="3.5" transform="rotate(-15 13.5 12)" fill="#fffaf0" opacity="0.85" />
            <circle cx="19" cy="19" r="0.9" fill="#c9b496" />
            <circle cx="14" cy="22" r="0.8" fill="#c9b496" />
          </g>
        );
      case 'cooked_egg':
        return (
          <g>
            <path d="M7 18 C5 13, 10 8, 16 9 C22 7, 27 12, 26 17 C27 22, 22 26, 15 25 C9 26, 6 22, 7 18 Z" fill="#f7f3eb" stroke="#d9cfc0" strokeWidth="1.3" />
            <circle cx="16" cy="17" r="4.8" fill="#f0a828" />
            <circle cx="14.6" cy="15.6" r="1.5" fill="#ffd966" />
          </g>
        );
      case 'crystal_shard':
        return (
          <g>
            <polygon points="16,3 23,12 20,27 12,27 9,12" fill="#3bb6cf" stroke="#1b677d" strokeWidth="1.3" />
            <polygon points="16,3 23,12 16,17 9,12" fill="#7ce8fa" opacity="0.85" />
            <polygon points="16,17 23,12 20,27 16,27" fill="#2388a3" opacity="0.7" />
            <circle cx="23.5" cy="7.5" r="1.4" fill="#d8fbff" />
          </g>
        );
      case 'swamp_herb':
        return (
          <g>
            <path d="M16 26 Q16 17 16 10" stroke="#3c7a48" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M16 22 Q9 20 7 14 Q13 14 16 20 Z" fill="#4f995d" stroke="#2f5e39" strokeWidth="1" />
            <path d="M16 19 Q23 17 25 11 Q19 11 16 17 Z" fill="#5fb06f" stroke="#2f5e39" strokeWidth="1" />
            <circle cx="16" cy="8.5" r="3.2" fill="#b46be8" stroke="#6d3896" strokeWidth="1.1" />
            <circle cx="15" cy="7.6" r="1" fill="#ebd2ff" />
          </g>
        );
      case 'healing_potion':
        return (
          <g>
            <rect x="13" y="4" width="6" height="3.2" rx="1" fill="#c98c54" />
            <rect x="12" y="7" width="8" height="2.4" rx="1" fill="#a8c9d4" />
            <path d="M13 9.5 L19 9.5 L24 18.5 C24.8 23.5, 21.5 27.5, 16 27.5 C10.5 27.5, 7.2 23.5, 8 18.5 Z" fill="#402026" stroke="#b5d6e0" strokeWidth="1.3" />
            <path d="M9.5 18.5 L22.5 18.5 C23.2 22.8, 20.5 26, 16 26 C11.5 26, 8.8 22.8, 9.5 18.5 Z" fill="#de4352" />
            <circle cx="13" cy="21" r="1.4" fill="#ff9ca6" opacity="0.85" />
            <path d="M14.5 13 L17.5 13" stroke="#ffdede" strokeWidth="1.2" opacity="0.7" />
          </g>
        );
      case 'whetstone':
        return (
          <g>
            <polygon points="5,19 14,9 27,13 18,24" fill="#6b7480" stroke="#39404a" strokeWidth="1.3" />
            <polygon points="5,19 18,24 18,27 5,22" fill="#485059" stroke="#30363e" strokeWidth="1.1" />
            <polygon points="18,24 27,13 27,16 18,27" fill="#545d68" stroke="#30363e" strokeWidth="1.1" />
            <line x1="12" y1="14" x2="21" y2="17" stroke="#b6c2cf" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="22" cy="8.5" r="1.3" fill="#ffe082" />
          </g>
        );
      case 'boat_sloop':
        return (
          <g>
            <line x1="16" y1="5" x2="16" y2="21" stroke="#6b4423" strokeWidth="2" />
            <polygon points="16,5.5 26,17.5 16,17.5" fill="#f2ead8" stroke="#bfa980" strokeWidth="1" />
            <polygon points="15,8 8,17.5 15,17.5" fill="#e4d9c3" stroke="#bfa980" strokeWidth="1" />
            <path d="M5 20 L27 20 L24 26 L8 26 Z" fill="#8b5930" stroke="#543317" strokeWidth="1.3" />
            <line x1="6" y1="22.5" x2="26" y2="22.5" stroke="#a87042" strokeWidth="1.2" />
          </g>
        );
      case 'boat_galleon':
        return (
          <g>
            <line x1="12" y1="5" x2="12" y2="20" stroke="#5e3a1c" strokeWidth="1.8" />
            <line x1="21" y1="6.5" x2="21" y2="20" stroke="#5e3a1c" strokeWidth="1.8" />
            <rect x="7" y="7" width="10" height="7" rx="1" fill="#f5eedc" stroke="#bda57a" strokeWidth="1" />
            <rect x="17" y="8.5" width="8" height="6" rx="1" fill="#ebdcb9" stroke="#bda57a" strokeWidth="1" />
            <path d="M4 19 L28 19 L25 26 L7 26 Z" fill="#633c1e" stroke="#36200f" strokeWidth="1.3" />
            <polygon points="27,20 31,21.5 26,24.5" fill="#8b96a3" stroke="#474f59" strokeWidth="1" />
            <circle cx="7" cy="18" r="1.5" fill="#ffbe4f" />
          </g>
        );
      case 'boat_upgrade_2':
        return (
          <g>
            <rect x="5" y="6" width="22" height="20" rx="2" fill="#2c4e6b" stroke="#75b6de" strokeWidth="1.4" />
            <line x1="16" y1="9" x2="16" y2="20" stroke="#f0d9b5" strokeWidth="1.6" />
            <polygon points="16,9.5 23,17.5 16,17.5" fill="#f7f1e3" />
            <path d="M9 20.5 L23 20.5 L21 23.5 L11 23.5 Z" fill="#b37846" />
            <text x="8" y="13" fontSize="6.5" fontWeight="bold" fill="#ffd970">II</text>
          </g>
        );
      case 'boat_upgrade_3':
        return (
          <g>
            <rect x="5" y="6" width="22" height="20" rx="2" fill="#3b2c59" stroke="#d9a446" strokeWidth="1.5" />
            <line x1="13" y1="9" x2="13" y2="20" stroke="#f0d9b5" strokeWidth="1.5" />
            <line x1="20" y1="10" x2="20" y2="20" stroke="#f0d9b5" strokeWidth="1.5" />
            <rect x="9.5" y="10.5" width="7" height="5" fill="#f7f1e3" />
            <rect x="17" y="11.5" width="6" height="4.5" fill="#ebdcb9" />
            <path d="M8.5 20.5 L24 20.5 L22 23.5 L10.5 23.5 Z" fill="#b37846" />
            <text x="7.5" y="12.5" fontSize="5.8" fontWeight="bold" fill="#ffd970">III</text>
          </g>
        );
      case 'flint':
        return (
          <g>
            <polygon points="8,22 12,8 22,7 25,17 19,25 10,25" fill="#464d56" stroke="#22272c" strokeWidth="1.4" />
            <polygon points="12,8 22,7 19,16 11,15" fill="#6b7480" />
            <polygon points="19,16 25,17 19,25 14,21" fill="#32373f" />
            <path d="M13 10 L19 10 L17 14" stroke="#a6b2bf" strokeWidth="1.2" fill="none" />
          </g>
        );
      case 'resin':
        return (
          <g>
            <path d="M16 5 C21 11, 24 16, 23 21 C22 25.5, 19 27, 16 27 C13 27, 10 25.5, 9 21 C8 16, 11 11, 16 5 Z" fill="#d97a1e" stroke="#7d3c06" strokeWidth="1.4" />
            <path d="M16 8 C19 13, 21 17, 20 21 C19.5 23.5, 18 24.5, 16 24.5" fill="none" stroke="#ffcf6b" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <circle cx="13" cy="18" r="1.7" fill="#ffe49e" opacity="0.7" />
          </g>
        );
      case 'sulfur':
        return (
          <g>
            <polygon points="6,21 10,12 17,8 25,13 26,22 17,26 9,25" fill="#d4b828" stroke="#7a660a" strokeWidth="1.3" />
            <polygon points="10,12 17,8 21,15 13,18" fill="#f2dc49" />
            <polygon points="21,15 25,13 26,22 17,26" fill="#b59a16" />
            <circle cx="15" cy="13" r="1.3" fill="#fff59d" />
          </g>
        );
      case 'obsidian':
        return (
          <g>
            <polygon points="16,4 23,11 25,21 18,27 9,25 7,15" fill="#211730" stroke="#0d0814" strokeWidth="1.4" />
            <polygon points="16,4 23,11 17,17 11,11" fill="#462d6b" />
            <polygon points="17,17 25,21 18,27 12,21" fill="#321e4d" />
            <path d="M14 7 L19 11 L16 15" stroke="#b98cff" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'wolf_fang':
        return (
          <g>
            <path d="M10 6 C18 7, 23 14, 21 26 C16 20, 13 15, 9 11 Z" fill="#efe8d5" stroke="#7c7361" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M11 8 C15 10, 18 14, 19 21" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
            <rect x="8" y="5" width="5" height="4" rx="1" transform="rotate(-18 10 7)" fill="#b89872" stroke="#614930" strokeWidth="1" />
          </g>
        );
      case 'chitin':
        return (
          <g>
            <path d="M8 10 C13 6, 20 6, 24 11 L25 22 C20 26, 12 26, 7 21 Z" fill="#6b3528" stroke="#361811" strokeWidth="1.4" />
            <path d="M9 13 Q16 10 24 14" fill="none" stroke="#a85b46" strokeWidth="1.6" />
            <path d="M8 18 Q16 15 24 19" fill="none" stroke="#a85b46" strokeWidth="1.6" />
            <path d="M11 9 L14 23" fill="none" stroke="#c97a63" strokeWidth="1.2" opacity="0.7" />
          </g>
        );
      case 'flint_spear':
        return (
          <g>
            <line x1="6" y1="26" x2="21" y2="11" stroke="#7c522d" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="18" y1="14" x2="21" y2="11" stroke="#b8925a" strokeWidth="3.2" />
            <polygon points="20,10 27,5 22,12 24,14 18,12" fill="#5e6773" stroke="#262b30" strokeWidth="1.2" />
            <polygon points="22,9 27,5 24,11" fill="#95a1b0" />
          </g>
        );
      case 'sword_obsidian':
        return (
          <g>
            <polygon points="10,20 25,5 27,7 12,22" fill="#2c1d42" stroke="#10091a" strokeWidth="1.2" />
            <line x1="12" y1="20" x2="25.5" y2="6.5" stroke="#a36eff" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="8" y1="17" x2="15" y2="24" stroke="#61428a" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="6" y1="26" x2="11" y2="21" stroke="#472e19" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="5.5" cy="26.5" r="1.8" fill="#a36eff" />
          </g>
        );
      case 'axe_obsidian':
        return (
          <g>
            <line x1="7" y1="26" x2="22" y2="10" stroke="#6b4423" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M16 7 L25 8 C27 12, 26 17, 22 20 L16 14 Z" fill="#2d1c45" stroke="#0f081a" strokeWidth="1.3" />
            <path d="M24 9 C26 12, 25 16, 22 19" fill="none" stroke="#b380ff" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        );
      case 'pick_obsidian':
        return (
          <g>
            <line x1="7" y1="26" x2="22" y2="10" stroke="#6b4423" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M11 6 Q20 7 26 18 L23 19 Q18 11 10 9 Z" fill="#2d1c45" stroke="#0f081a" strokeWidth="1.3" />
            <path d="M14 7.5 Q20 9 24.5 16.5" fill="none" stroke="#b380ff" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );
      case 'resin_torch':
        return (
          <g>
            <line x1="8" y1="26" x2="19" y2="15" stroke="#754c29" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="17" y="12" width="5" height="5" rx="1" transform="rotate(-45 19.5 14.5)" fill="#cf761f" stroke="#5e3008" strokeWidth="1" />
            <path d="M20 5 C24 8, 26 11.5, 23 14.5 C20 15, 18 12.5, 20 5 Z" fill="#ff8f26" />
            <path d="M21 7.5 C23 9.5, 24 11.5, 22 13.5 C20.5 13.5, 20 11.5, 21 7.5 Z" fill="#fff078" />
          </g>
        );
      case 'arrow_fire':
        return (
          <g>
            <line x1="7" y1="25" x2="22" y2="10" stroke="#855a30" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M6 22 L9 25 L5 27 Z" fill="#d94e34" />
            <path d="M10 26 L7 23 L12 27 Z" fill="#f08c42" />
            <polygon points="20,9 26,6 23,12" fill="#e65322" />
            <path d="M22 5 C26 6, 27 9.5, 24.5 12 C22.5 12, 21 9, 22 5 Z" fill="#ffbd3b" opacity="0.9" />
          </g>
        );
      case 'arrow_obsidian':
        return (
          <g>
            <line x1="7" y1="25" x2="22" y2="10" stroke="#453859" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M6 22 L9 25 L5 27 Z" fill="#7c4dff" />
            <path d="M10 26 L7 23 L12 27 Z" fill="#b388ff" />
            <polygon points="19,10 27,5 22,13" fill="#231538" stroke="#b388ff" strokeWidth="1" />
          </g>
        );
      case 'armor_chitin':
        return (
          <g>
            <path d="M8 7 L13 6 L16 9 L19 6 L24 7 L26 14 L22 15 L22 26 L10 26 L10 15 L6 14 Z" fill="#753a2a" stroke="#361810" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M10 14 Q16 12 22 14" fill="none" stroke="#b8664e" strokeWidth="1.5" />
            <path d="M10 19 Q16 17 22 19" fill="none" stroke="#b8664e" strokeWidth="1.5" />
            <circle cx="16" cy="11.5" r="1.4" fill="#d98e68" />
          </g>
        );
      case 'smoked_meat':
        return (
          <g>
            <ellipse cx="16.5" cy="16" rx="9" ry="6" transform="rotate(-25 16.5 16)" fill="#6e2c1f" stroke="#38140d" strokeWidth="1.4" />
            <ellipse cx="15.5" cy="15" rx="6.5" ry="3.8" transform="rotate(-25 15.5 15)" fill="#963e2c" />
            <line x1="11" y1="15" x2="21" y2="16" stroke="#d98a6c" strokeWidth="1.3" opacity="0.8" />
            <path d="M12 7 Q14 5 13 3 M18 6 Q20 4 19 2" fill="none" stroke="#b8b0a4" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        );
      case 'antidote_salve':
        return (
          <g>
            <rect x="9" y="12" width="14" height="13" rx="3" fill="#5e4028" stroke="#332113" strokeWidth="1.3" />
            <rect x="11" y="9" width="10" height="3.5" rx="1" fill="#a88057" stroke="#4f351e" strokeWidth="1.1" />
            <ellipse cx="16" cy="18.5" rx="4.5" ry="3.2" fill="#5ec472" />
            <path d="M16 16.5 V20.5 M14 18.5 H18" stroke="#e9ffed" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        );
      case 'bear_trap':
        return (
          <g>
            <ellipse cx="16" cy="19" rx="10.5" ry="5.5" fill="none" stroke="#57606b" strokeWidth="2.4" />
            <polygon points="8,16 10,12 12,16" fill="#9aa5b1" />
            <polygon points="14,14 16,10 18,14" fill="#9aa5b1" />
            <polygon points="20,16 22,12 24,16" fill="#9aa5b1" />
            <circle cx="16" cy="19" r="3" fill="#7d8794" stroke="#323840" strokeWidth="1.2" />
          </g>
        );
      case 'smokehouse':
        return (
          <g>
            <polygon points="16,5 26,12 6,12" fill="#6b4426" stroke="#3b2310" strokeWidth="1.3" />
            <rect x="8" y="12" width="16" height="14" rx="1" fill="#825330" stroke="#452a15" strokeWidth="1.3" />
            <rect x="12" y="15" width="8" height="11" fill="#2b1d14" />
            <path d="M16 3 Q18 2 17 0.5" fill="none" stroke="#c7bfb3" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="16" cy="23" r="2.2" fill="#ff8438" />
          </g>
        );
      case 'hunter_totem':
        return (
          <g>
            <rect x="13" y="8" width="6" height="19" rx="1" fill="#6b4728" stroke="#362210" strokeWidth="1.3" />
            <polygon points="10,9 16,4 22,9 19,14 13,14" fill="#d9cbb0" stroke="#615644" strokeWidth="1.2" />
            <circle cx="14.2" cy="9.5" r="1" fill="#ff7338" />
            <circle cx="17.8" cy="9.5" r="1" fill="#ff7338" />
            <line x1="9" y1="16" x2="23" y2="16" stroke="#8c5f35" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'ship_cannon':
        return (
          <g>
            <rect x="6" y="19" width="20" height="5" rx="1.2" fill="#7a4c25" stroke="#3e240f" strokeWidth="1.2" />
            <circle cx="9.5" cy="24.5" r="2.6" fill="#3a3f46" stroke="#181b1f" strokeWidth="1.1" />
            <circle cx="22.5" cy="24.5" r="2.6" fill="#3a3f46" stroke="#181b1f" strokeWidth="1.1" />
            <path d="M7 13 L25 10.5 L26 16.5 L8 19 Z" fill="#3e464f" stroke="#181c20" strokeWidth="1.3" />
            <circle cx="6.5" cy="16" r="2.3" fill="#2b3138" stroke="#15181c" strokeWidth="1" />
            <rect x="13" y="11" width="2.4" height="6.8" fill="#c99a3b" opacity="0.85" />
            <ellipse cx="25.5" cy="13.5" rx="1.4" ry="3.1" fill="#181b1f" />
          </g>
        );
      case 'cannonball':
        return (
          <g>
            <circle cx="16" cy="16" r="9.5" fill="#333942" stroke="#14171c" strokeWidth="1.5" />
            <circle cx="13" cy="12.5" r="3" fill="#6a7482" opacity="0.85" />
            <circle cx="12" cy="11.5" r="1.2" fill="#b4bec9" opacity="0.9" />
          </g>
        );
      case 'pirate_pistol':
        return (
          <g>
            <path d="M5 24 Q8 16 14 15 L15 20 Q11 21 9 27 Z" fill="#7c4a24" stroke="#3b200d" strokeWidth="1.3" strokeLinejoin="round" />
            <rect x="13" y="11" width="14" height="4.8" rx="1.2" fill="#464d56" stroke="#1c2026" strokeWidth="1.2" transform="rotate(-12 13 11)" />
            <rect x="14" y="12" width="3.5" height="5" rx="0.8" fill="#d4a442" stroke="#6b4e16" strokeWidth="1" transform="rotate(-12 14 12)" />
            <path d="M16 18 Q18 22 20 18" fill="none" stroke="#d4a442" strokeWidth="1.3" />
            <circle cx="26.5" cy="10.2" r="1.8" fill="#23272d" stroke="#b0bac7" strokeWidth="0.9" />
          </g>
        );
      case 'pistol_ammo':
        return (
          <g>
            <circle cx="12" cy="19" r="4.6" fill="#4b535e" stroke="#1a1e24" strokeWidth="1.2" />
            <circle cx="20" cy="19" r="4.6" fill="#4b535e" stroke="#1a1e24" strokeWidth="1.2" />
            <circle cx="16" cy="12" r="4.6" fill="#5e6876" stroke="#1a1e24" strokeWidth="1.2" />
            <circle cx="14.5" cy="10.5" r="1.2" fill="#c5cfd9" />
            <circle cx="10.5" cy="17.5" r="1.1" fill="#b4bec9" />
          </g>
        );
      case 'treasure_map':
        return (
          <g>
            <rect x="5" y="7" width="22" height="18" rx="2.5" fill="#e6cf9c" stroke="#6d4c26" strokeWidth="1.4" />
            <path d="M8 12 Q13 9 17 14 T24 12" fill="none" stroke="#8a6032" strokeWidth="1.2" strokeDasharray="2 2" />
            <path d="M17.5 16.5 L22.5 21.5 M22.5 16.5 L17.5 21.5" stroke="#c93629" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="10" cy="19" r="2.2" fill="#6b9f56" opacity="0.65" />
          </g>
        );
      case 'shovel_wood':
        return (
          <g transform="rotate(38 16 16)">
            <rect x="14.2" y="3" width="3.6" height="17" rx="1.2" fill="#8b5a2b" stroke="#422813" strokeWidth="1.2" />
            <rect x="11.5" y="2.2" width="9" height="2.8" rx="1" fill="#6a421f" stroke="#422813" strokeWidth="1.1" />
            <path d="M10.5 19 H21.5 L20.2 26.2 Q16 30.2 11.8 26.2 Z" fill="#b37f48" stroke="#4d3116" strokeWidth="1.3" />
            <line x1="16" y1="20" x2="16" y2="27" stroke="#8d5d2f" strokeWidth="1.1" />
          </g>
        );
      case 'shovel_iron':
        return (
          <g transform="rotate(38 16 16)">
            <rect x="14.2" y="3" width="3.6" height="17" rx="1.2" fill="#7c4e26" stroke="#3b2310" strokeWidth="1.2" />
            <rect x="11.5" y="2.2" width="9" height="2.8" rx="1" fill="#4f5963" stroke="#252b31" strokeWidth="1.1" />
            <path d="M10.5 19 H21.5 L20.2 26.2 Q16 30.2 11.8 26.2 Z" fill="#9fb0be" stroke="#38424b" strokeWidth="1.3" />
            <path d="M12.5 21 H16 V26.8" fill="none" stroke="#dbe7f0" strokeWidth="1.1" opacity="0.8" />
          </g>
        );
      case 'heart_kraken':
        return (
          <g>
            <circle cx="16" cy="16" r="13" fill="#1dd9c4" opacity="0.22" />
            <path d="M16 27 C8 21 5 15 5 10.8 C5 7.3 7.8 5 11 5 C13.2 5 15 6.2 16 7.8 C17 6.2 18.8 5 21 5 C24.2 5 27 7.3 27 10.8 C27 15 24 21 16 27 Z" fill="#199e95" stroke="#85fff1" strokeWidth="1.6" />
            <path d="M11 10.5 Q12.5 8 15 11" fill="none" stroke="#c8fff8" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16" cy="15.5" r="2.6" fill="#8ffff2" />
          </g>
        );
      case 'heart_monstrum':
        return (
          <g>
            <circle cx="16" cy="16" r="13" fill="#ff3c2e" opacity="0.22" />
            <path d="M16 27 C8 21 5 15 5 10.8 C5 7.3 7.8 5 11 5 C13.2 5 15 6.2 16 7.8 C17 6.2 18.8 5 21 5 C24.2 5 27 7.3 27 10.8 C27 15 24 21 16 27 Z" fill="#a81d18" stroke="#c9d4de" strokeWidth="1.8" />
            <path d="M11 14 L21 14 M16 9 L16 22" stroke="#ff7a66" strokeWidth="1.4" opacity="0.9" />
            <circle cx="16" cy="15" r="2.8" fill="#ff5436" />
          </g>
        );
      case 'heart_dragon':
        return (
          <g>
            <circle cx="16" cy="16" r="13" fill="#ffaa1c" opacity="0.28" />
            <path d="M16 27 C8 21 5 15 5 10.8 C5 7.3 7.8 5 11 5 C13.2 5 15 6.2 16 7.8 C17 6.2 18.8 5 21 5 C24.2 5 27 7.3 27 10.8 C27 15 24 21 16 27 Z" fill="#d95814" stroke="#ffe175" strokeWidth="1.8" />
            <path d="M16 8 L18.5 14 L16 20 L13.5 14 Z" fill="#fff2a6" />
            <circle cx="16" cy="14.5" r="2" fill="#ffffff" opacity="0.85" />
          </g>
        );
      // --- 5 SHIELDS ---
      case 'shield_wood':
        return (
          <g>
            <path d="M16 4 L26 8 V16 C26 22.2 21.5 26.8 16 29 C10.5 26.8 6 22.2 6 16 V8 Z" fill="#8b5a2b" stroke="#3c240f" strokeWidth="1.8" />
            <path d="M12 6.8 V26.8 M16 5.2 V28.2 M20 6.8 V26.8" stroke="#5b3717" strokeWidth="1.2" opacity="0.7" />
            <circle cx="16" cy="15.5" r="3.4" fill="#b4bec7" stroke="#3a4249" strokeWidth="1.3" />
          </g>
        );
      case 'shield_iron':
        return (
          <g>
            <path d="M16 3.5 L26.5 7.8 V16.2 C26.5 22.6 21.8 27.2 16 29.5 C10.2 27.2 5.5 22.6 5.5 16.2 V7.8 Z" fill="#8e9ba6" stroke="#2f3840" strokeWidth="1.8" />
            <path d="M16 6 L24 9.3 V16 C24 21 20.5 24.8 16 26.8 C11.5 24.8 8 21 8 16 V9.3 Z" fill="#b8c4ce" stroke="#52606b" strokeWidth="1.1" />
            <path d="M16 7 V25.5 M9 14.5 H23" stroke="#5f6d79" strokeWidth="2" />
            <circle cx="16" cy="14.5" r="2.2" fill="#e6eef4" />
          </g>
        );
      case 'shield_spiked':
        return (
          <g>
            <path d="M16 2 L17.6 5.5 L14.4 5.5 Z M27 8.5 L29.5 6.8 L27.5 11 Z M28 18 L30.5 19.2 L26.8 21 Z M16 30 L17.6 26.5 L14.4 26.5 Z M4 18 L1.5 19.2 L5.2 21 Z M5 8.5 L2.5 6.8 L4.5 11 Z" fill="#d3dbe0" stroke="#2c3339" strokeWidth="0.9" />
            <path d="M16 5 L25.5 8.8 V16 C25.5 21.8 21.2 25.8 16 28 C10.8 25.8 6.5 21.8 6.5 16 V8.8 Z" fill="#4f565e" stroke="#23272c" strokeWidth="1.6" />
            <circle cx="16" cy="15.5" r="4.2" fill="#992b2b" stroke="#221212" strokeWidth="1.2" />
            <path d="M16 12.2 L17.2 15.5 L16 18.8 L14.8 15.5 Z" fill="#e2eaef" />
          </g>
        );
      case 'shield_aegis':
        return (
          <g>
            <circle cx="16" cy="16" r="13.5" fill="#49d4f5" opacity="0.2" />
            <path d="M16 3.5 L26.5 7.5 V16 C26.5 22.8 21.6 27.2 16 29.5 C10.4 27.2 5.5 22.8 5.5 16 V7.5 Z" fill="#1e6f8f" stroke="#d8b45c" strokeWidth="2" />
            <path d="M16 7.5 L22.2 15.5 L16 24.5 L9.8 15.5 Z" fill="#63eaff" stroke="#e8fbff" strokeWidth="1.2" />
            <path d="M16 10.5 L19 15.5 L16 20.5 L13 15.5 Z" fill="#e9fcff" />
          </g>
        );
      case 'shield_dragon':
        return (
          <g>
            <circle cx="16" cy="16" r="13.5" fill="#ff661a" opacity="0.22" />
            <path d="M16 3.5 L26.5 7.5 V16 C26.5 22.8 21.6 27.2 16 29.5 C10.4 27.2 5.5 22.8 5.5 16 V7.5 Z" fill="#7a1b12" stroke="#f0b63e" strokeWidth="2" />
            <path d="M10 12 Q13 15 16 12 Q19 15 22 12 M10.5 17 Q13.5 20 16 17 Q18.5 20 21.5 17" fill="none" stroke="#cf3a1c" strokeWidth="1.6" />
            <path d="M16 9 L19.5 15.5 L16 23 L12.5 15.5 Z" fill="#ff9f1c" stroke="#fff1a6" strokeWidth="1.1" />
          </g>
        );
      // --- 5 BOWS & CROSSBOWS ---
      case 'bow_recurve':
        return (
          <g>
            <path d="M10 4 C19 6 24 11 23.5 16 C24 21 19 26 10 28" fill="none" stroke="#8b5224" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M10 4 C12 2.5 14 4.5 14 5.5 M10 28 C12 29.5 14 27.5 14 26.5" fill="none" stroke="#e4d6b5" strokeWidth="2" strokeLinecap="round" />
            <line x1="10.5" y1="4.8" x2="10.5" y2="27.2" stroke="#e8e4da" strokeWidth="1.1" />
            <line x1="6" y1="16" x2="27" y2="16" stroke="#b38756" strokeWidth="1.6" />
            <polygon points="29,16 24.5,13.5 24.5,18.5" fill="#d0dae0" stroke="#2c353d" strokeWidth="0.9" />
          </g>
        );
      case 'bow_long':
        return (
          <g>
            <path d="M11 2.8 Q26 16 11 29.2" fill="none" stroke="#6f431e" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M11 2.8 Q22 16 11 29.2" fill="none" stroke="#a66c38" strokeWidth="1" opacity="0.6" />
            <line x1="11.2" y1="3.4" x2="11.2" y2="28.6" stroke="#f0ece3" strokeWidth="1" />
            <line x1="5" y1="16" x2="28" y2="16" stroke="#d9c6a0" strokeWidth="1.6" />
            <polygon points="30,16 25.5,13.8 25.5,18.2" fill="#e0e7ec" stroke="#2b333a" strokeWidth="0.8" />
          </g>
        );
      case 'bow_obsidian':
        return (
          <g>
            <circle cx="17" cy="16" r="12" fill="#9b4dff" opacity="0.2" />
            <path d="M10 3.5 L19 9 L23.5 16 L19 23 L10 28.5" fill="none" stroke="#271c36" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M11 4.5 L19 9.5 L22.5 16 L19 22.5 L11 27.5" fill="none" stroke="#b366ff" strokeWidth="1.2" strokeLinejoin="round" />
            <line x1="10.5" y1="4" x2="10.5" y2="28" stroke="#d5a6ff" strokeWidth="1" />
            <line x1="5" y1="16" x2="27" y2="16" stroke="#c39eff" strokeWidth="1.6" />
            <polygon points="29.5,16 24.5,13.5 24.5,18.5" fill="#d9b3ff" stroke="#2a1640" strokeWidth="0.9" />
          </g>
        );
      case 'crossbow_heavy':
        return (
          <g>
            <path d="M7 10 Q16 5 25 10" fill="none" stroke="#7d8a96" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="7.5" y1="10" x2="16" y2="18" stroke="#e4dfd4" strokeWidth="1.2" />
            <line x1="24.5" y1="10" x2="16" y2="18" stroke="#e4dfd4" strokeWidth="1.2" />
            <rect x="14" y="6.5" width="4" height="22" rx="1.2" fill="#6b4222" stroke="#2e1909" strokeWidth="1.3" />
            <line x1="16" y1="3" x2="16" y2="17" stroke="#c9d3dc" strokeWidth="1.8" />
            <polygon points="16,1.5 13.5,6.2 18.5,6.2" fill="#eef4f8" stroke="#2c353d" strokeWidth="0.8" />
          </g>
        );
      case 'crossbow_repeat':
        return (
          <g>
            <path d="M5.5 12 Q16 6.5 26.5 12" fill="none" stroke="#b58d3f" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="6" y1="12" x2="16" y2="18.5" stroke="#ece6da" strokeWidth="1.1" />
            <line x1="26" y1="12" x2="16" y2="18.5" stroke="#ece6da" strokeWidth="1.1" />
            <rect x="13.5" y="7" width="5" height="21" rx="1.2" fill="#593a20" stroke="#26170b" strokeWidth="1.2" />
            <rect x="12.2" y="10.5" width="7.6" height="8" rx="1" fill="#8998a5" stroke="#283138" strokeWidth="1.2" />
            <path d="M13.5 12.8 H18.5 M13.5 15 H18.5" stroke="#ffd86e" strokeWidth="1.3" />
            <polygon points="16,2.2 13.8,6.5 18.2,6.5" fill="#e6edf2" stroke="#2d363e" strokeWidth="0.8" />
          </g>
        );
      // --- 5 PISTOLS ---
      case 'pistol_dual':
        return (
          <g>
            <g transform="rotate(-28 16 16)">
              <rect x="8" y="10" width="15" height="3.8" rx="1" fill="#7c8791" stroke="#252b30" strokeWidth="1.2" />
              <path d="M10 13.5 L6.5 21 L9.8 22.2 L13.5 13.8 Z" fill="#7a4c25" stroke="#301b0a" strokeWidth="1.1" />
            </g>
            <g transform="rotate(28 16 16) translate(32 0) scale(-1 1)">
              <rect x="8" y="10" width="15" height="3.8" rx="1" fill="#a8b4be" stroke="#252b30" strokeWidth="1.2" />
              <path d="M10 13.5 L6.5 21 L9.8 22.2 L13.5 13.8 Z" fill="#8d592c" stroke="#301b0a" strokeWidth="1.1" />
            </g>
          </g>
        );
      case 'pistol_blunderbuss':
        return (
          <g>
            <path d="M12 13 L25 9.5 L28 7.5 L28.5 18 L24.5 16.5 L12 16 Z" fill="#9ea8b0" stroke="#272e34" strokeWidth="1.5" strokeLinejoin="round" />
            <ellipse cx="27.2" cy="12.8" rx="1.6" ry="4.8" fill="#1e2226" stroke="#c89e47" strokeWidth="1.1" />
            <path d="M12 13.5 L5.5 16.5 L4.5 23 L8.5 24 L11.5 18 L14 16 Z" fill="#7d4a22" stroke="#2f1a0a" strokeWidth="1.4" strokeLinejoin="round" />
            <rect x="13" y="12.5" width="2.4" height="4.2" fill="#cfa446" />
          </g>
        );
      case 'pistol_musket':
        return (
          <g transform="rotate(-35 16 16)">
            <rect x="2" y="14.5" width="27" height="2.8" rx="0.8" fill="#8e9ba6" stroke="#242b31" strokeWidth="1.2" />
            <rect x="5" y="16" width="14" height="2.5" rx="0.8" fill="#764720" stroke="#2e1909" strokeWidth="1.1" />
            <path d="M5.5 16.5 L1.5 19.5 L2.5 22 L7.5 18.5 Z" fill="#5e3717" stroke="#261407" strokeWidth="1.1" />
            <rect x="12" y="12.8" width="6" height="1.8" rx="0.6" fill="#d9b24c" stroke="#473610" strokeWidth="0.7" />
          </g>
        );
      case 'pistol_flare':
        return (
          <g>
            <circle cx="24" cy="11" r="6" fill="#ff7a1c" opacity="0.32" />
            <rect x="10" y="9.5" width="14" height="6" rx="1.2" fill="#d9491a" stroke="#451506" strokeWidth="1.5" />
            <path d="M11 15.5 L7.5 24 L11.5 25 L14.5 15.5 Z" fill="#2e343b" stroke="#14171a" strokeWidth="1.3" />
            <circle cx="24.5" cy="12.5" r="2.6" fill="#ffdc5e" />
          </g>
        );
      case 'pistol_hand_cannon':
        return (
          <g>
            <path d="M10 11 L26.5 9 L27.5 19 L10 17 Z" fill="#464d54" stroke="#181b1f" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="12.5" y="10.2" width="2.5" height="7.6" fill="#c99b3b" />
            <rect x="22" y="9.4" width="2.5" height="9.2" fill="#c99b3b" />
            <ellipse cx="26.8" cy="14" rx="1.8" ry="4.5" fill="#17191c" />
            <path d="M10 15.5 L5.5 22.5 L9.5 24.5 L13.5 17.5 Z" fill="#6f411c" stroke="#2c1708" strokeWidth="1.3" />
          </g>
        );
      // --- 5 WAR MACHINES ---
      case 'wm_ballista':
        return (
          <g>
            <path d="M4 11 Q16 4 28 11" fill="none" stroke="#6f4521" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="5" y1="11" x2="16" y2="19" stroke="#e4dfd4" strokeWidth="1.3" />
            <line x1="27" y1="11" x2="16" y2="19" stroke="#e4dfd4" strokeWidth="1.3" />
            <rect x="13" y="6" width="6" height="19" rx="1" fill="#8b5a2b" stroke="#311d0b" strokeWidth="1.4" />
            <line x1="16" y1="2.5" x2="16" y2="21" stroke="#b6c2cc" strokeWidth="2.4" />
            <polygon points="16,1 12.5,6.8 19.5,6.8" fill="#edf4f8" stroke="#262e36" strokeWidth="1" />
            <circle cx="10" cy="24.5" r="3" fill="#4f3218" stroke="#211308" strokeWidth="1.2" />
            <circle cx="22" cy="24.5" r="3" fill="#4f3218" stroke="#211308" strokeWidth="1.2" />
          </g>
        );
      case 'wm_catapult':
        return (
          <g>
            <rect x="6" y="19" width="20" height="4.5" rx="1" fill="#7c4b23" stroke="#2e1909" strokeWidth="1.4" />
            <line x1="20" y1="20" x2="9" y2="9" stroke="#99612f" strokeWidth="3" strokeLinecap="round" />
            <path d="M5.5 10 Q8 6 12.5 9.5 Q9 12.5 5.5 10 Z" fill="#5e3a1b" stroke="#291708" strokeWidth="1.1" />
            <circle cx="9.2" cy="7.5" r="3.2" fill="#889096" stroke="#2d3236" strokeWidth="1.1" />
            <circle cx="10" cy="24" r="3.4" fill="#4d3117" stroke="#1e1208" strokeWidth="1.3" />
            <circle cx="22" cy="24" r="3.4" fill="#4d3117" stroke="#1e1208" strokeWidth="1.3" />
          </g>
        );
      case 'wm_flamethrower':
        return (
          <g>
            <circle cx="25.5" cy="12" r="5.5" fill="#ff6a00" opacity="0.32" />
            <rect x="4" y="11.5" width="13" height="7" rx="2" fill="#b57a28" stroke="#3d270a" strokeWidth="1.4" />
            <rect x="16.5" y="12.8" width="6.5" height="3.8" fill="#565f66" stroke="#202529" strokeWidth="1.2" />
            <path d="M22.5 14.5 C24.5 9 29 9.5 29.5 13 C28 16 25.5 18.5 22.5 14.5 Z" fill="#ff5500" />
            <path d="M23.5 14 C25 11.5 27.5 11.8 27.5 13.5 C26.5 15.2 24.8 15.8 23.5 14 Z" fill="#ffe15c" />
            <rect x="8" y="18.5" width="4" height="6" rx="1" fill="#3a291a" />
          </g>
        );
      case 'wm_mortar':
        return (
          <g>
            <path d="M8 21 L22 7 L27 12 L13 26 Z" fill="#424a52" stroke="#16191c" strokeWidth="1.6" strokeLinejoin="round" />
            <ellipse cx="24.5" cy="9.5" rx="3.4" ry="1.8" transform="rotate(45 24.5 9.5)" fill="#16181a" stroke="#9aa6b0" strokeWidth="1" />
            <rect x="6" y="22.5" width="18" height="4.5" rx="1.2" fill="#70441f" stroke="#2c190a" strokeWidth="1.4" />
            <circle cx="11" cy="25.5" r="2.5" fill="#9ea8b0" stroke="#242a2f" strokeWidth="1" />
            <circle cx="24.5" cy="5.5" r="2.2" fill="#ffaa22" />
          </g>
        );
      case 'wm_tesla':
        return (
          <g>
            <circle cx="22" cy="11" r="8" fill="#42e3ff" opacity="0.24" />
            <rect x="4" y="12" width="13" height="8" rx="1.5" fill="#525e68" stroke="#1f252b" strokeWidth="1.4" />
            <rect x="17" y="10.5" width="4.5" height="11" fill="#b87333" stroke="#3b210b" strokeWidth="1.2" />
            <path d="M17.5 13.5 H21 M17.5 16.5 H21 M17.5 19.5 H21" stroke="#ffd27d" strokeWidth="1.1" />
            <circle cx="23.5" cy="11.5" r="2.8" fill="#9cf5ff" stroke="#1888a6" strokeWidth="1" />
            <path d="M25.5 9 L29.5 6 L27.5 10.5 L30.5 12.5 L26 14" fill="none" stroke="#c8fbff" strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        );
      // --- 5 MELEE & SPECIAL ---
      case 'weapon_halberd':
        return (
          <g transform="rotate(28 16 16)">
            <rect x="14.6" y="2" width="2.8" height="28" rx="1" fill="#70441f" stroke="#2b1909" strokeWidth="1.2" />
            <polygon points="16,0.5 13.2,8 18.8,8" fill="#dce4eb" stroke="#2c343b" strokeWidth="1.1" />
            <path d="M16 7 H24 Q26 12 22.5 16 H16 Z" fill="#9ca9b4" stroke="#2e363e" strokeWidth="1.2" />
            <path d="M15 9 L10.5 11.5 L15 13 Z" fill="#b8c4ce" stroke="#2c343b" strokeWidth="1" />
          </g>
        );
      case 'weapon_warhammer':
        return (
          <g transform="rotate(-32 16 16)">
            <rect x="14.4" y="6" width="3.2" height="24" rx="1" fill="#6b4220" stroke="#2b1809" strokeWidth="1.2" />
            <rect x="6.5" y="4.5" width="19" height="8.5" rx="1.8" fill="#7f8d98" stroke="#262e35" strokeWidth="1.6" />
            <rect x="9" y="5.8" width="14" height="2.4" fill="#c7d2db" opacity="0.7" />
            <rect x="12.5" y="3.5" width="7" height="10.5" rx="1" fill="#b88c38" stroke="#3c2b0a" strokeWidth="1.1" />
          </g>
        );
      case 'weapon_katana':
        return (
          <g transform="rotate(42 16 16)">
            <path d="M15 20 Q16.8 11 18.5 2 Q16.2 1.8 14.5 20 Z" fill="#e6eff5" stroke="#303c45" strokeWidth="1.2" />
            <rect x="11.5" y="19.5" width="9" height="2.4" rx="0.8" fill="#d9a636" stroke="#3d2c07" strokeWidth="1" />
            <rect x="14.3" y="21.8" width="3.4" height="8" rx="0.9" fill="#8e1b1b" stroke="#2e0909" strokeWidth="1.2" />
            <path d="M14.3 23.8 L17.7 25.2 M14.3 26.2 L17.7 27.6" stroke="#210909" strokeWidth="1" />
          </g>
        );
      case 'weapon_scythe':
        return (
          <g>
            <line x1="7" y1="28.5" x2="22" y2="5.5" stroke="#453023" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M21 6.5 C12 4.5 7 9.5 6.5 16.5 C10.5 12.2 15.5 10.5 21 10.5 Z" fill="#6f7a85" stroke="#1f252b" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M20.5 7.5 C14.5 6.2 10 9 8.4 13.5" fill="none" stroke="#c89eff" strokeWidth="1.3" opacity="0.85" />
          </g>
        );
      case 'weapon_trident':
        return (
          <g transform="rotate(30 16 16)">
            <circle cx="16" cy="9" r="8" fill="#2ee6cf" opacity="0.22" />
            <rect x="14.6" y="11" width="2.8" height="19" rx="1" fill="#d4a63a" stroke="#423009" strokeWidth="1.1" />
            <path d="M9.5 13.5 H22.5 M10 13.5 V5 M16 13.5 V2 M22 13.5 V5" fill="none" stroke="#53f0dc" strokeWidth="2.3" strokeLinecap="round" />
            <polygon points="16,0.5 13.8,4.8 18.2,4.8" fill="#c9fff8" stroke="#136b61" strokeWidth="0.8" />
            <polygon points="10,3 8.2,6.5 11.8,6.5" fill="#c9fff8" stroke="#136b61" strokeWidth="0.7" />
            <polygon points="22,3 20.2,6.5 23.8,6.5" fill="#c9fff8" stroke="#136b61" strokeWidth="0.7" />
          </g>
        );
      default:
        return <circle cx="16" cy="16" r="8" fill="#999" />;
    }
  };

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
        {renderSvg()}
      </svg>
      {itemId === 'key' && keyColor && (
        <span
          className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#181512]"
          style={{ backgroundColor: keyColor }}
          title={lockId ? `Zamek #${lockId}` : undefined}
        />
      )}
    </div>
  );
};
