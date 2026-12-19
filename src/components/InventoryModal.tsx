import React, { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  Utensils,
  Trophy,
  CheckCircle2,
  Sparkles,
  ArrowUpCircle,
  Lock,
} from 'lucide-react';
import type { HudSnapshot, InventoryTab, ItemId, RecipeGroup, UpgradeId } from '../game/types';
import {
  BACKPACK_SIZE,
  CREATIVE_CATALOG_ITEMS,
  HOTBAR_SIZE,
  ITEMS,
  MAX_STACK,
  RECIPES,
  canCraftRecipe,
  countRecipeIngredient,
  getRecipeIngredientRequiredCount,
} from '../game/recipes';
import { ACHIEVEMENTS } from '../game/achievements';
import {
  UPGRADE_BRANCHES,
  UPGRADE_NODES,
  canUnlockUpgrade,
  computeUpgradeBonuses,
} from '../game/upgrades';
import { ItemIcon } from './ItemIcon';

interface InventoryModalProps {
  snap: HudSnapshot;
  onClose: () => void;
  onSetTab: (tab: InventoryTab) => void;
  onMoveSlot: (fromIdx: number, toIdx: number) => void;
  onQuickTransferSlot: (idx: number) => void;
  onDropSlot: (idx: number) => void;
  onEatSlot: (idx: number) => void;
  onCraft: (recipeId: string) => void;
  onSpawnCreativeItem?: (itemId: ItemId) => void;
  onUnlockUpgrade?: (id: UpgradeId) => void;
}

const RECIPE_GROUPS: { id: RecipeGroup; title: string }[] = [
  { id: 'stations', title: 'Stacje rzemieślnicze i Warsztat łodzi' },
  { id: 'smelt', title: 'Piec — przetapianie rud i szkło' },
  { id: 'weapons', title: 'Miecze i walka (szkielety i polowania)' },
  { id: 'armor', title: 'Pancerze, łuk i pochodnie' },
  { id: 'wood_tools', title: 'Narzędzia do drewna' },
  { id: 'pickaxes', title: 'Kilofy (skały i rudy)' },
  { id: 'building', title: 'Skrzynie, oświetlenie i obóz' },
  { id: 'cooking', title: 'Kuchnia obozowa, napary i leczenie' },
  { id: 'survival', title: 'Rolnictwo, wędkowanie i zasoby' },
];

export const InventoryModal: React.FC<InventoryModalProps> = ({
  snap,
  onClose,
  onSetTab,
  onMoveSlot,
  onQuickTransferSlot,
  onDropSlot,
  onEatSlot,
  onCraft,
  onSpawnCreativeItem,
  onUnlockUpgrade,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const upgradeBonuses = computeUpgradeBonuses(snap.upgrades.unlocked);
  const coalCostMult = upgradeBonuses.coalCostMult;

  // Hover + press F to quickly swap between backpack (6x4) and hotbar (1-8)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (snap.inventoryTab !== 'backpack') return;
      if (e.code !== 'KeyF' || e.repeat) return;
      if (hoveredIdx === null || !snap.slots[hoveredIdx]) return;
      e.preventDefault();
      setSelectedIdx(null);
      onQuickTransferSlot(hoveredIdx);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snap.inventoryTab, hoveredIdx, snap.slots, onQuickTransferSlot]);

  const handleSlotClick = (e: React.MouseEvent, idx: number) => {
    if (e.shiftKey && snap.slots[idx]) {
      setSelectedIdx(null);
      onQuickTransferSlot(idx);
      return;
    }
    if (selectedIdx === null) {
      if (snap.slots[idx]) setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    onMoveSlot(selectedIdx, idx);
    setSelectedIdx(null);
  };

  const inspectIdx = selectedIdx ?? hoveredIdx;
  const inspectedSlot = inspectIdx !== null ? snap.slots[inspectIdx] : null;
  const inspectedDef = inspectedSlot ? ITEMS[inspectedSlot.itemId] : null;

  const renderSlotButton = (idx: number, hotbarNumber?: number) => {
    const slot = snap.slots[idx];
    const isPicked = selectedIdx === idx;
    const isActiveHotbar = hotbarNumber !== undefined && snap.selectedHotbar === idx;

    return (
      <button
        key={idx}
        type="button"
        onClick={(e) => handleSlotClick(e, idx)}
        onMouseEnter={() => setHoveredIdx(idx)}
        onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
        className={`relative aspect-square w-full rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
          isPicked
            ? 'bg-[rgba(224,164,70,0.28)] border-[#E0A446] ring-1 ring-[#E0A446]'
            : hoveredIdx === idx && slot
            ? 'bg-[rgba(64,55,46,0.96)] border-[#E0A446]/65'
            : isActiveHotbar
            ? 'bg-[rgba(58,50,42,0.92)] border-[rgba(224,164,70,0.5)]'
            : 'bg-[rgba(40,35,30,0.88)] border-[rgba(245,240,230,0.11)] hover:bg-[rgba(58,50,42,0.95)]'
        }`}
      >
        {hotbarNumber !== undefined && (
          <span className="absolute top-1 left-1.5 text-[10px] tabular-nums text-[#B8AE9E]">
            {hotbarNumber}
          </span>
        )}
        {slot && (
          <>
            <ItemIcon
              itemId={slot.itemId}
              size={34}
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
      <div className="w-full max-w-3xl bg-[rgba(22,19,16,0.96)] border border-[rgba(245,240,230,0.16)] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header + Tabs */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[rgba(245,240,230,0.12)]">
          <div className="flex items-center gap-1 p-1 bg-[rgba(40,35,30,0.9)] rounded-lg">
            <button
              type="button"
              onClick={() => onSetTab('backpack')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snap.inventoryTab === 'backpack'
                  ? 'bg-[#E0A446] text-[#181512]'
                  : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
              }`}
            >
              Ekwipunek
            </button>
            <button
              type="button"
              onClick={() => onSetTab('crafting')}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snap.inventoryTab === 'crafting'
                  ? 'bg-[#E0A446] text-[#181512]'
                  : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
              }`}
            >
              Crafting
            </button>
            <button
              type="button"
              onClick={() => onSetTab('upgrades')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums ${
                snap.inventoryTab === 'upgrades'
                  ? 'bg-[#E0A446] text-[#181512]'
                  : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
              }`}
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              Drzewko
              {snap.upgrades.skillPoints > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${
                    snap.inventoryTab === 'upgrades'
                      ? 'bg-[#181512]/20 text-[#181512]'
                      : 'bg-[#E0A446]/25 text-[#F7DC88]'
                  }`}
                >
                  +{snap.upgrades.skillPoints}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSetTab('achievements')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 tabular-nums ${
                snap.inventoryTab === 'achievements'
                  ? 'bg-[#E0A446] text-[#181512]'
                  : 'text-[#B8AE9E] hover:text-[#F5F0E6]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Osiągnięcia ({snap.achievements.unlocked.length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#B8AE9E] tabular-nums">
            <span>
              <strong className="text-[#E0A446]">F</strong> — przerzuć
            </span>
            <span aria-hidden="true">·</span>
            <span>Stos: {MAX_STACK}</span>
            <span aria-hidden="true">·</span>
            <span>Plecak: 6×4 ({BACKPACK_SIZE})</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij ekwipunek"
            className="p-2 rounded-lg text-[#B8AE9E] hover:text-[#F5F0E6] hover:bg-[rgba(245,240,230,0.08)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {snap.inventoryTab === 'backpack' ? (
          <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 items-start">
              {/* 6x4 Backpack Grid */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-sm font-semibold text-[#F5F0E6]">
                      Plecak (6×4)
                    </h2>
                    <span className="text-xs text-[#B8AE9E] tabular-nums">
                      · Pancerz:{' '}
                      <strong className={snap.armorTier > 0 ? 'text-[#CBE8C2]' : 'text-[#B8AE9E]'}>
                        {snap.armorTier === 4
                          ? 'Płaszcz pustynny (-24%, -45% pragn.)'
                          : snap.armorTier === 3
                          ? 'Kożuch wilczy (-40%, +88% mróz)'
                          : snap.armorTier === 2
                          ? 'Żelazny (-52%)'
                          : snap.armorTier === 1
                          ? 'Skórzany (-28%)'
                          : 'Brak'}
                      </strong>
                    </span>
                  </div>
                  <span className="text-xs text-[#B8AE9E]">
                    {selectedIdx !== null
                      ? 'Kliknij docelowy slot, aby przenieść lub połączyć'
                      : 'Kliknij slot, aby przenieść przedmiot'}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {Array.from({ length: BACKPACK_SIZE }, (_, i) =>
                    renderSlotButton(HOTBAR_SIZE + i)
                  )}
                </div>
              </div>

              {/* Inspector Panel */}
              <div className="bg-[rgba(32,28,24,0.9)] border border-[rgba(245,240,230,0.1)] rounded-xl p-4 min-h-[210px] flex flex-col justify-between">
                {inspectedSlot && inspectedDef ? (
                  <>
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-lg bg-[rgba(48,42,36,0.9)] border border-[rgba(245,240,230,0.1)] flex items-center justify-center shrink-0">
                          <ItemIcon
                            itemId={inspectedSlot.itemId}
                            size={34}
                            lockId={inspectedSlot.lockId}
                            keyColor={inspectedSlot.keyColor}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-semibold text-sm text-[#F5F0E6] truncate">
                            {inspectedSlot.itemId === 'key' && inspectedSlot.lockId !== undefined
                              ? `Klucz #${inspectedSlot.lockId}`
                              : inspectedDef.name}
                          </div>
                          <div className="text-xs text-[#B8AE9E] tabular-nums">
                            {inspectedSlot.itemId === 'key'
                              ? `Kolor: ${inspectedSlot.keyColorName ?? '—'}`
                              : inspectedDef.stackable
                              ? `${inspectedSlot.count} / ${MAX_STACK}`
                              : 'Narzędzie'}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-[#B8AE9E] leading-relaxed">
                        {inspectedDef.description}
                      </p>
                      {inspectedDef.woodPower && (
                        <div className="mt-2 text-xs text-[#CBE8C2] tabular-nums">
                          Drewno: +{inspectedDef.woodPower} / uderzenie
                        </div>
                      )}
                      {inspectedDef.rockPower && (
                        <div className="mt-1 text-xs text-[#CBE8C2] tabular-nums">
                          Skały i rudy: +{inspectedDef.rockPower} / uderzenie
                        </div>
                      )}
                      {inspectedDef.swordDamage && (
                        <div className="mt-1 text-xs text-[#F7DC88] tabular-nums">
                          Obrażenia wręcz: {inspectedDef.swordDamage}
                        </div>
                      )}
                      {inspectedDef.bowDamage && (
                        <div className="mt-1 text-xs text-[#F7DC88] tabular-nums">
                          Obrażenia z łuku: {inspectedDef.bowDamage}
                        </div>
                      )}
                      {inspectedDef.armorTier && (
                        <div className="mt-1 text-xs text-[#CBE8C2] tabular-nums">
                          Ochrona pancerza:{' '}
                          {inspectedDef.armorTier === 5
                            ? '-64% obr. · +58% mróz'
                            : inspectedDef.armorTier === 4
                            ? '-24% obr. · -45% pragnienia'
                            : inspectedDef.armorTier === 3
                            ? '-40% obr. · +88% mróz'
                            : inspectedDef.armorTier === 2
                            ? '-52% obrażeń'
                            : '-28% obrażeń'}
                        </div>
                      )}
                      {inspectedSlot.itemId === 'water_flask' && (
                        <div className="mt-1 text-xs text-[#7FD0F5] tabular-nums">
                          Ładunki wody: {inspectedSlot.charges ?? 3} / 3
                        </div>
                      )}
                      {inspectedDef.hungerRestore && (
                        <div className="mt-1 text-xs text-[#CBE8C2] tabular-nums">
                          Głód: +{inspectedDef.hungerRestore}
                        </div>
                      )}
                      {inspectedDef.thirstRestore && (
                        <div className="mt-1 text-xs text-[#7FD0F5] tabular-nums">
                          Woda: +{inspectedDef.thirstRestore}
                        </div>
                      )}
                      {inspectedDef.staminaRestore && (
                        <div className="mt-1 text-xs text-[#F7DC88] tabular-nums">
                          Energia: +{inspectedDef.staminaRestore}
                        </div>
                      )}
                      {inspectedDef.healthRestore && (
                        <div className="mt-1 text-xs text-[#CBE8C2] tabular-nums">
                          Leczenie: +{inspectedDef.healthRestore} HP
                        </div>
                      )}
                      {inspectedDef.warmthRestore && (
                        <div className="mt-1 text-xs text-[#FFBC70] tabular-nums">
                          Rozgrzanie: +{inspectedDef.warmthRestore} ciepła
                        </div>
                      )}
                    </div>

                    {selectedIdx !== null && (
                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-[rgba(245,240,230,0.1)]">
                        {(inspectedDef.hungerRestore ||
                          inspectedDef.thirstRestore ||
                          inspectedDef.healthRestore ||
                          inspectedDef.warmthRestore ||
                          inspectedDef.staminaRestore ||
                          inspectedDef.armorTier ||
                          inspectedSlot.itemId === 'whetstone') && (
                          <button
                            type="button"
                            onClick={() => {
                              onEatSlot(selectedIdx);
                              if (snap.slots[selectedIdx]?.count === 1) setSelectedIdx(null);
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#78B367]/20 hover:bg-[#78B367]/30 border border-[#78B367]/50 text-xs font-medium text-[#CBE8C2] transition-colors cursor-pointer"
                          >
                            <Utensils className="w-3.5 h-3.5" />
                            {inspectedDef.armorTier
                              ? 'Załóż'
                              : inspectedSlot.itemId === 'whetstone'
                              ? 'Naostrz'
                              : inspectedSlot.itemId === 'water_flask' ||
                                inspectedSlot.itemId === 'herbal_tea' ||
                                inspectedSlot.itemId === 'healing_potion'
                              ? 'Wypij'
                              : inspectedSlot.itemId === 'bandage' ||
                                inspectedSlot.itemId === 'antidote_salve'
                              ? 'Opatrz'
                              : 'Zjedz'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onDropSlot(selectedIdx);
                            setSelectedIdx(null);
                          }}
                          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D96452]/15 hover:bg-[#D96452]/25 border border-[#D96452]/40 text-xs font-medium text-[#F4A193] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Wyrzuć
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-[#B8AE9E] my-auto text-center leading-relaxed">
                    Najedź lub kliknij przedmiot, aby zobaczyć szczegóły, numer klucza lub go zjeść.
                  </div>
                )}
              </div>
            </div>

            {/* 8-Slot Hotbar */}
            <div className="pt-4 border-t border-[rgba(245,240,230,0.1)]">
              <h2 className="font-display text-sm font-semibold text-[#F5F0E6] mb-2.5">
                Pasek podręczny (1–8)
              </h2>
              <div className="grid grid-cols-8 gap-2">
                {Array.from({ length: HOTBAR_SIZE }, (_, i) => renderSlotButton(i, i + 1))}
              </div>
            </div>
          </div>
        ) : snap.inventoryTab === 'crafting' ? (
          /* Manual Crafting Tab (station recipes live inside each station's [E] modal) */
          <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-6">
            {snap.isCreative && onSpawnCreativeItem && (
              <section className="bg-[rgba(38,31,22,0.92)] border border-[#E0A446]/45 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E0A446]" />
                    <h2 className="font-display text-sm font-semibold text-[#F7DC88]">
                      Katalog kreatywny (1 klik = dodaj do plecaka)
                    </h2>
                  </div>
                  <span className="text-[11px] text-[#B8AE9E]">
                    Surowce +10 · Narzędzia i stacje +1
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                  {CREATIVE_CATALOG_ITEMS.map((itemId) => {
                    const def = ITEMS[itemId];
                    return (
                      <button
                        key={itemId}
                        type="button"
                        onClick={() => onSpawnCreativeItem(itemId)}
                        title={`${def.name} — kliknij, aby dodać`}
                        className="flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-[rgba(24,20,16,0.88)] hover:bg-[rgba(224,164,70,0.22)] border border-[rgba(245,240,230,0.12)] hover:border-[#E0A446] transition-colors cursor-pointer"
                      >
                        <ItemIcon itemId={itemId} size={28} />
                        <span className="text-[10px] leading-tight text-[#F5F0E6] text-center line-clamp-2 w-full">
                          {def.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 bg-[rgba(32,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-4 py-2.5 text-xs">
              <span className="text-[#B8AE9E]">
                <strong className="text-[#F5F0E6]">Tworzenie ręczne</strong> — podstawowe narzędzia, ognisko i budowa stacji. Zaawansowane przedmioty wytworzysz podchodząc i naciskając <strong className="text-[#E0A446]">[E]</strong> na Stole rzemieślniczym, Piecu, Kowadle, Krawcu lub Warsztacie szkutniczym.
              </span>
            </div>

            {RECIPE_GROUPS.map((group) => {
              const items = RECIPES.filter((r) =>
                snap.isCreative ? r.group === group.id : r.group === group.id && !r.requiredStation
              );
              if (items.length === 0) return null;
              return (
                <section key={group.id}>
                  <h2 className="font-display text-sm font-semibold text-[#F5F0E6] mb-3">
                    {group.title}
                  </h2>
                  <div className="divide-y divide-[rgba(245,240,230,0.08)] border border-[rgba(245,240,230,0.1)] rounded-xl bg-[rgba(32,28,24,0.75)]">
                    {items.map((recipe) => {
                      const outDef = ITEMS[recipe.outputId];
                      const craftable = canCraftRecipe(
                        snap.slots,
                        recipe,
                        snap.nearbyStations,
                        snap.isCreative,
                        coalCostMult
                      );
                      return (
                        <div
                          key={recipe.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-lg bg-[rgba(48,42,36,0.9)] border border-[rgba(245,240,230,0.1)] flex items-center justify-center shrink-0">
                              <ItemIcon itemId={recipe.outputId} size={32} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                                <span className="font-display font-semibold text-[#F5F0E6] truncate">
                                  {outDef.name}
                                  {recipe.outputCount > 1 ? ` ×${recipe.outputCount}` : ''}
                                </span>
                                <span className="text-[#B8AE9E] text-xs whitespace-nowrap">
                                  · {recipe.statNote}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs tabular-nums">
                                {snap.isCreative ? (
                                  <span className="text-[#CBE8C2]">Darmowe (Tryb kreatywny)</span>
                                ) : (
                                  recipe.ingredients.map((ing) => {
                                    const reqCount = getRecipeIngredientRequiredCount(
                                      recipe,
                                      ing,
                                      coalCostMult
                                    );
                                    const have = countRecipeIngredient(snap.slots, ing.itemId);
                                    const ok = have >= reqCount;
                                    const ingName =
                                      ing.itemId === 'fish'
                                        ? 'Dowolna ryba'
                                        : ITEMS[ing.itemId].name;
                                    return (
                                      <span
                                        key={ing.itemId}
                                        className={ok ? 'text-[#CBE8C2]' : 'text-[#F4A193]'}
                                      >
                                        {ingName}: {have}/{reqCount}
                                      </span>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!craftable}
                            onClick={() => onCraft(recipe.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              craftable
                                ? 'bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] cursor-pointer'
                                : 'bg-[rgba(245,240,230,0.06)] text-[#B8AE9E]/60 cursor-not-allowed'
                            }`}
                          >
                            Wytwórz
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
            <p className="text-xs text-[#B8AE9E]">
              Wskazówka: Złoto, bursztyn, perły, kryształy głębin i starożytne monety pozwolą zbudować Warsztat szkutniczy oraz okręty Poz. I–III do żeglugi między 8 wyspami.
            </p>
          </div>
        ) : snap.inventoryTab === 'upgrades' ? (
          /* 4-Branch Upgrade Tree Tab */
          <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-5">
            {/* Level + XP Bar + Points Header */}
            <div className="bg-[rgba(32,28,24,0.9)] border border-[rgba(245,240,230,0.12)] rounded-xl p-4 flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded bg-[#E0A446]/20 border border-[#E0A446]/50 text-[#F7DC88] font-display font-semibold tabular-nums">
                    Poziom {snap.upgrades.level}
                  </span>
                  <span className="text-[#F5F0E6] font-medium tabular-nums">
                    Doświadczenie: {snap.upgrades.xp} / {snap.xpForNextLevel} PD
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-[#B8AE9E]">
                    Odkryte wyspy:{' '}
                    <strong className="text-[#7FD0F5]">{snap.discoveredIslands.length}/8</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded bg-[rgba(40,35,30,0.95)] border border-[rgba(245,240,230,0.14)] text-[#F7DC88] font-semibold">
                    {snap.isCreative
                      ? 'Punkty: ∞ (Kreatywny)'
                      : `Punkty ulepszeń: ${snap.upgrades.skillPoints}`}
                  </span>
                </div>
              </div>
              <div className="h-2 bg-[rgba(245,240,230,0.1)] rounded-md overflow-hidden">
                <div
                  className="h-full bg-[#E0A446] transition-all duration-200"
                  style={{
                    width: `${Math.max(
                      2,
                      Math.min(100, Math.round((snap.upgrades.xp / Math.max(1, snap.xpForNextLevel)) * 100))
                    )}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-[#B8AE9E]">
                Zdobywaj PD za ścinanie drzew, wydobycie rud, walkę, rzemiosło, ulepszanie łodzi i odkrywanie nowych wysp.
              </p>
            </div>

            {/* 4 Branches */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {UPGRADE_BRANCHES.map((branch) => {
                const nodes = UPGRADE_NODES.filter((n) => n.branch === branch.id).sort(
                  (a, b) => a.tier - b.tier
                );
                return (
                  <div
                    key={branch.id}
                    className="bg-[rgba(28,24,20,0.9)] border border-[rgba(245,240,230,0.11)] rounded-xl p-4 flex flex-col gap-3"
                  >
                    <div
                      className="pl-3 border-l-2"
                      style={{ borderColor: branch.accentHex }}
                    >
                      <h3 className="font-display text-sm font-semibold text-[#F5F0E6]">
                        {branch.name}
                      </h3>
                      <p className="text-[11px] text-[#B8AE9E]">{branch.subtitle}</p>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {nodes.map((node) => {
                        const isUnlocked = snap.upgrades.unlocked.includes(node.id);
                        const check = canUnlockUpgrade(snap.upgrades, node.id, snap.isCreative);
                        const tierNumeral = node.tier === 1 ? 'I' : node.tier === 2 ? 'II' : 'III';
                        return (
                          <div
                            key={node.id}
                            className={`rounded-lg border p-3 flex flex-col gap-1.5 transition-colors ${
                              isUnlocked
                                ? 'bg-[rgba(224,164,70,0.12)] border-[#E0A446]/55'
                                : check.ok
                                ? 'bg-[rgba(40,35,30,0.88)] border-[rgba(245,240,230,0.2)]'
                                : 'bg-[rgba(22,19,16,0.75)] border-[rgba(245,240,230,0.08)]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {isUnlocked ? (
                                  <CheckCircle2
                                    className="w-4 h-4 shrink-0"
                                    style={{ color: branch.accentHex }}
                                  />
                                ) : check.ok ? (
                                  <ArrowUpCircle
                                    className="w-4 h-4 shrink-0"
                                    style={{ color: branch.accentHex }}
                                  />
                                ) : (
                                  <Lock className="w-3.5 h-3.5 text-[#8E8578] shrink-0" />
                                )}
                                <span className="font-display text-xs font-semibold text-[#F5F0E6] truncate">
                                  [{tierNumeral}] {node.name}
                                </span>
                              </div>
                              <span className="text-[11px] tabular-nums text-[#E0A446] shrink-0 font-semibold">
                                {isUnlocked
                                  ? 'Aktywne'
                                  : snap.isCreative
                                  ? 'Darmowe'
                                  : `${node.cost} pkt`}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#B8AE9E] leading-snug">
                              {node.description}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[11px] font-medium text-[#CBE8C2]">
                                {node.bonusSummary}
                              </span>
                              {!isUnlocked && (
                                <button
                                  type="button"
                                  disabled={!check.ok}
                                  onClick={() => onUnlockUpgrade?.(node.id)}
                                  title={check.ok ? 'Odblokuj ulepszenie' : check.reason}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                                    check.ok
                                      ? 'bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] cursor-pointer'
                                      : 'bg-[rgba(245,240,230,0.06)] text-[#8E8578] cursor-not-allowed'
                                  }`}
                                >
                                  {check.ok ? 'Odblokuj' : check.reason ?? 'Zablokowane'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Achievements Tab */
          <div className="p-6 overflow-y-auto brzeg-scroll flex flex-col gap-4">
            <div className="flex items-center justify-between bg-[rgba(32,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-4 py-3 text-xs">
              <span className="text-[#F5F0E6] font-medium">
                Zdobyte osiągnięcia wyspy
              </span>
              <span className="text-[#E0A446] font-semibold tabular-nums">
                {snap.achievements.unlocked.length} / {ACHIEVEMENTS.length}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((ach) => {
                const isDone = snap.achievements.unlocked.includes(ach.id);
                const val = Math.min(ach.target, snap.achievements.stats[ach.statKey] ?? 0);
                const pct = Math.round((val / ach.target) * 100);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3.5 flex flex-col gap-2 ${
                      isDone
                        ? 'bg-[rgba(224,164,70,0.12)] border-[#E0A446]/55'
                        : 'bg-[rgba(32,28,24,0.78)] border-[rgba(245,240,230,0.1)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-[#E0A446] shrink-0" />
                        ) : (
                          <Trophy className="w-4 h-4 text-[#B8AE9E]/60 shrink-0" />
                        )}
                        <span
                          className={`font-display text-sm font-semibold truncate ${
                            isDone ? 'text-[#F7DC88]' : 'text-[#F5F0E6]'
                          }`}
                        >
                          {ach.title}
                        </span>
                      </div>
                      <span className="text-[11px] tabular-nums text-[#B8AE9E] shrink-0">
                        {val}/{ach.target}
                      </span>
                    </div>
                    <p className="text-xs text-[#B8AE9E] leading-relaxed">{ach.description}</p>
                    <div className="h-1.5 bg-[rgba(245,240,230,0.1)] rounded-full overflow-hidden">
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${Math.max(0, Math.min(100, pct))}%`,
                          backgroundColor: isDone ? '#E0A446' : '#78B367',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
