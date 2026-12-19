import React from 'react';
import { X } from 'lucide-react';
import type { HudSnapshot, StationType } from '../game/types';
import {
  ITEMS,
  RECIPES,
  STATION_LABELS,
  canCraftRecipe,
  countRecipeIngredient,
  getRecipeIngredientRequiredCount,
} from '../game/recipes';
import { computeUpgradeBonuses } from '../game/upgrades';
import { ItemIcon } from './ItemIcon';

interface StationModalProps {
  snap: HudSnapshot;
  onCraft: (recipeId: string) => void;
  onClose: () => void;
}

const STATION_SUBTITLES: Record<StationType, string> = {
  workbench: 'Kilofy, motyka, wędka, strzały, skrzynia i wyposażenie obozu',
  furnace: 'Przetop rud, wypalanie szkła oraz pieczenie mięsa, ryb i chleba',
  anvil: 'Wykuwanie miedzianych, żelaznych i złotych narzędzi, mieczy, zbroi oraz lampionów',
  tailor: 'Szycie bukłaków, zbroi, paralotni, mikstury odnowy i łuku',
  boatyard: 'Budowa łodzi (Poz. I–III), zestawów rozbudowy i żagli do rejsów między wyspami',
};

const STATION_VERB: Record<StationType, string> = {
  workbench: 'Wytwórz',
  furnace: 'Przetop / Upiecz',
  anvil: 'Wykuj',
  tailor: 'Uszyj',
  boatyard: 'Zbuduj',
};

export const StationModal: React.FC<StationModalProps> = ({ snap, onCraft, onClose }) => {
  const station = snap.activeStation;
  if (!station) return null;

  const stationRecipes = RECIPES.filter((r) => r.requiredStation === station);
  const coalCostMult = computeUpgradeBonuses(snap.upgrades.unlocked).coalCostMult;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(12,10,8,0.62)] p-4">
      <div className="w-full max-w-2xl bg-[rgba(22,19,16,0.96)] border border-[rgba(245,240,230,0.16)] rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[86vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[rgba(245,240,230,0.12)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[rgba(40,35,30,0.92)] border border-[rgba(224,164,70,0.36)] flex items-center justify-center shrink-0">
              <ItemIcon itemId={station} size={32} />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-[#F5F0E6] truncate">
                {STATION_LABELS[station]}
              </h2>
              <p className="text-xs text-[#B8AE9E] truncate">{STATION_SUBTITLES[station]}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij okno stacji"
            className="p-2 rounded-lg text-[#B8AE9E] hover:text-[#F5F0E6] hover:bg-[rgba(245,240,230,0.08)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Recipes list */}
        <div className="p-5 overflow-y-auto brzeg-scroll flex flex-col gap-3">
          <div className="divide-y divide-[rgba(245,240,230,0.08)] border border-[rgba(245,240,230,0.1)] rounded-xl bg-[rgba(32,28,24,0.8)]">
            {stationRecipes.map((recipe) => {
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
                    <div className="w-11 h-11 rounded-lg bg-[rgba(48,42,36,0.92)] border border-[rgba(245,240,230,0.1)] flex items-center justify-center shrink-0">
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
                              ing.itemId === 'fish' ? 'Dowolna ryba' : ITEMS[ing.itemId].name;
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
                    {STATION_VERB[station]}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[#B8AE9E] px-1">
            <span>Receptury dostępne wyłącznie w tej stacji.</span>
            <span>[Esc] Zamknij</span>
          </div>
        </div>
      </div>
    </div>
  );
};
