import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { HudSnapshot, InventorySlot } from '../game/types';
import { BACKPACK_SIZE, CHEST_TIER_INFO, HOTBAR_SIZE, ITEMS } from '../game/recipes';
import { ItemIcon } from './ItemIcon';

interface ChestModalProps {
  snap: HudSnapshot;
  onClose: () => void;
  onMove: (
    fromSource: 'player' | 'chest',
    fromIdx: number,
    toSource: 'player' | 'chest',
    toIdx: number
  ) => void;
  onQuickTransfer: (source: 'player' | 'chest', idx: number) => void;
}

export const ChestModal: React.FC<ChestModalProps> = ({
  snap,
  onClose,
  onMove,
  onQuickTransfer,
}) => {
  const [selected, setSelected] = useState<{
    source: 'player' | 'chest';
    idx: number;
  } | null>(null);
  const [hovered, setHovered] = useState<{
    source: 'player' | 'chest';
    idx: number;
  } | null>(null);

  const tierInfo = CHEST_TIER_INFO[snap.activeChestTier ?? 'wood'];

  // Hover + press F for instant auto-transfer between chest and player inventory
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyF' || e.repeat) return;
      if (!hovered) return;
      const slot =
        hovered.source === 'chest'
          ? snap.activeChestSlots[hovered.idx]
          : snap.slots[hovered.idx];
      if (!slot) return;
      e.preventDefault();
      setSelected(null);
      onQuickTransfer(hovered.source, hovered.idx);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hovered, snap.activeChestSlots, snap.slots, onQuickTransfer]);

  const handleClick = (
    e: React.MouseEvent,
    source: 'player' | 'chest',
    idx: number,
    slot: InventorySlot | null
  ) => {
    if (e.shiftKey && slot) {
      setSelected(null);
      onQuickTransfer(source, idx);
      return;
    }
    if (!selected) {
      if (slot) setSelected({ source, idx });
      return;
    }
    if (selected.source === source && selected.idx === idx) {
      setSelected(null);
      return;
    }
    onMove(selected.source, selected.idx, source, idx);
    setSelected(null);
  };

  const renderSlot = (
    source: 'player' | 'chest',
    idx: number,
    slot: InventorySlot | null,
    label?: number
  ) => {
    const isPicked = selected?.source === source && selected?.idx === idx;
    const isHovered = hovered?.source === source && hovered?.idx === idx;
    const title = slot
      ? slot.itemId === 'key' && slot.lockId !== undefined
        ? `Klucz #${slot.lockId} · [F] przerzuć`
        : `${ITEMS[slot.itemId].name} (${slot.count}) · [F] przerzuć`
      : undefined;
    return (
      <button
        key={`${source}_${idx}`}
        type="button"
        title={title}
        onClick={(e) => handleClick(e, source, idx, slot)}
        onMouseEnter={() => setHovered({ source, idx })}
        onMouseLeave={() =>
          setHovered((prev) =>
            prev && prev.source === source && prev.idx === idx ? null : prev
          )
        }
        className={`relative aspect-square w-full rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
          isPicked
            ? 'bg-[rgba(224,164,70,0.28)] border-[#E0A446] ring-1 ring-[#E0A446]'
            : isHovered && slot
            ? 'bg-[rgba(64,55,46,0.96)] border-[#E0A446]/65'
            : 'bg-[rgba(40,35,30,0.88)] border-[rgba(245,240,230,0.11)] hover:bg-[rgba(58,50,42,0.95)]'
        }`}
      >
        {label !== undefined && (
          <span className="absolute top-1 left-1.5 text-[10px] tabular-nums text-[#B8AE9E]">
            {label}
          </span>
        )}
        {slot && (
          <>
            <ItemIcon
              itemId={slot.itemId}
              size={32}
              lockId={slot.lockId}
              keyColor={slot.keyColor}
            />
            {slot.itemId === 'key' && slot.lockId !== undefined ? (
              <span className="absolute bottom-1 right-1.5 text-[10px] font-semibold tabular-nums text-[#F7DC88]">
                #{slot.lockId}
              </span>
            ) : slot.itemId === 'water_flask' ? (
              <span className="absolute bottom-1 right-1.5 text-[10px] font-semibold tabular-nums text-[#7FD0F5]">
                {slot.charges ?? 3}/3
              </span>
            ) : (
              slot.count > 1 && (
                <span className="absolute bottom-1 right-1.5 text-[11px] font-semibold tabular-nums text-[#F5F0E6]">
                  {slot.count}
                </span>
              )
            )}
          </>
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(12,10,8,0.62)] p-4">
      <div className="w-full max-w-xl bg-[rgba(22,19,16,0.96)] border border-[rgba(245,240,230,0.16)] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(245,240,230,0.12)]">
          <div>
            <h2 className="font-display text-lg font-bold text-[#F5F0E6]">
              {tierInfo.label}
            </h2>
            <p className="text-xs text-[#B8AE9E]">
              Najedź i wciśnij <strong className="text-[#E0A446]">F</strong> (lub Shift + klik), aby automatycznie przerzucić
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij skrzynię"
            className="p-2 rounded-lg text-[#B8AE9E] hover:text-[#F5F0E6] hover:bg-[rgba(245,240,230,0.08)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-5">
          {/* Dynamic Chest grid: 6x2 (12), 6x3 (18), or 6x4 (24) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display text-sm font-semibold text-[#E0A446]">
                Zawartość skrzyni ({tierInfo.gridLabel})
              </span>
              <span className="text-xs text-[#B8AE9E] tabular-nums">
                {snap.activeChestSlots.filter((s) => s !== null).length} / {tierInfo.size}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: tierInfo.size }, (_, i) =>
                renderSlot('chest', i, snap.activeChestSlots[i] ?? null)
              )}
            </div>
          </div>

          {/* Player backpack 6x4 */}
          <div className="pt-4 border-t border-[rgba(245,240,230,0.1)]">
            <span className="font-display text-sm font-semibold text-[#F5F0E6] block mb-2">
              Plecak (6×4)
            </span>
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: BACKPACK_SIZE }, (_, i) =>
                renderSlot('player', HOTBAR_SIZE + i, snap.slots[HOTBAR_SIZE + i])
              )}
            </div>
          </div>

          {/* Player hotbar 1-8 */}
          <div className="pt-3 border-t border-[rgba(245,240,230,0.1)]">
            <span className="font-display text-sm font-semibold text-[#F5F0E6] block mb-2">
              Pasek podręczny (1–8)
            </span>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: HOTBAR_SIZE }, (_, i) =>
                renderSlot('player', i, snap.slots[i], i + 1)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
