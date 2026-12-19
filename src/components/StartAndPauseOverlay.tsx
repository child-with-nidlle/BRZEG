import React, { useState } from 'react';
import {
  Home,
  Play,
  RotateCcw,
  Save,
  Skull,
  Sparkles,
  Sunrise,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface StartOverlayProps {
  snap: HudSnapshot;
  onStartSlot: (slot: number, creative: boolean) => void;
  onContinueSlot: (slot: number) => void;
  onDeleteSlot: (slot: number) => void;
}

export const StartOverlay: React.FC<StartOverlayProps> = ({
  snap,
  onStartSlot,
  onContinueSlot,
  onDeleteSlot,
}) => {
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-t from-[rgba(18,15,12,0.86)] via-[rgba(18,15,12,0.38)] to-[rgba(18,15,12,0.22)] p-4 overflow-y-auto">
      <div className="w-full max-w-3xl text-center flex flex-col items-center my-auto">
        <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-[#F5F0E6] drop-shadow-md">
          Brzeg
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#F5F0E6]/90 max-w-xl leading-relaxed drop-shadow-sm">
          Archipelag ośmiu wysp: buduj potężne statki z armatami, walcz ze szkieletami piratów, szukaj skarbów z map i oswajaj konie.
        </p>

        {/* Save Slots */}
        <div className="mt-7 w-full bg-[rgba(22,19,16,0.92)] border border-[rgba(245,240,230,0.16)] rounded-2xl p-4 sm:p-5 text-left shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[rgba(245,240,230,0.1)]">
            <h2 className="font-display text-sm sm:text-base font-semibold text-[#F5F0E6]">
              Wybierz slot zapisu
            </h2>
            <span className="text-xs text-[#B8AE9E]">3 niezależne światy lokalne</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {snap.saveSlots.map((slot) => {
              const savedLabel = slot.savedAt
                ? new Date(slot.savedAt).toLocaleString('pl-PL', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : null;
              const isConfirming = confirmDeleteSlot === slot.slot;

              return (
                <div
                  key={slot.slot}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                    slot.exists
                      ? 'bg-[rgba(34,29,24,0.92)] border-[rgba(224,164,70,0.32)]'
                      : 'bg-[rgba(24,21,18,0.78)] border-[rgba(245,240,230,0.1)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#F5F0E6]">
                        Slot {slot.slot + 1}
                      </span>
                      {slot.exists && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                            slot.isCreative
                              ? 'bg-[#E0A446]/18 border-[#E0A446]/45 text-[#F7DC88]'
                              : 'bg-[#78B367]/16 border-[#78B367]/40 text-[#CBE8C2]'
                          }`}
                        >
                          {slot.isCreative ? 'Kreatywny' : 'Przetrwanie'}
                        </span>
                      )}
                    </div>

                    {slot.exists ? (
                      <div className="mt-2.5 flex flex-col gap-1 text-xs text-[#D4CBBF] tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-[#9E9486]">Dzień</span>
                          <span className="font-semibold text-[#F5F0E6]">{slot.dayCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#9E9486]">Zdrowie</span>
                          <span className="font-semibold text-[#F5F0E6]">{Math.round(slot.hp)} HP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#9E9486]">Budowle / Statki</span>
                          <span className="font-semibold text-[#F5F0E6]">
                            {slot.buildsCount} / {slot.boatsCount}
                          </span>
                        </div>
                        {savedLabel && (
                          <div className="mt-1 pt-1 border-t border-[rgba(245,240,230,0.08)] text-[10px] text-[#8E8578]">
                            Zapis: {savedLabel}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-[#8E8578]">
                        Pusty slot — rozpocznij nową przygodę na archipelagu.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {slot.exists ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onContinueSlot(slot.slot)}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] font-display font-semibold text-xs transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Kontynuuj
                        </button>
                        {!isConfirming ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlot(slot.slot)}
                            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D96452]/12 hover:bg-[#D96452]/24 border border-[#D96452]/32 text-[11px] text-[#F4A193] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Usuń zapis
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteSlot(null);
                                onDeleteSlot(slot.slot);
                              }}
                              className="flex-1 px-2 py-1.5 rounded-lg bg-[#D96452] text-[#181512] font-semibold text-[11px] cursor-pointer"
                            >
                              Potwierdź
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlot(null)}
                              className="px-2 py-1.5 rounded-lg bg-[rgba(40,35,30,0.9)] border border-[rgba(245,240,230,0.14)] text-[11px] text-[#F5F0E6] cursor-pointer"
                            >
                              Anuluj
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onStartSlot(slot.slot, false)}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] font-display font-semibold text-xs transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Nowy świat
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartSlot(slot.slot, true)}
                          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgba(42,34,22,0.9)] hover:bg-[rgba(58,46,28,0.96)] border border-[#E0A446]/40 text-[11px] text-[#F7DC88] transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-[#E0A446]" />
                          Tryb kreatywny
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 bg-[rgba(24,21,18,0.84)] border border-[rgba(245,240,230,0.14)] rounded-xl px-5 py-3 text-xs text-[#B8AE9E] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 max-w-2xl">
          <span><strong className="text-[#F5F0E6]">WASD</strong> ruch / sterowanie</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-[#F5F0E6]">LPM</strong> atak / pistolet / mapa</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-[#F5F0E6]">Spacja</strong> armata na statku</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-[#F5F0E6]">E</strong> wejdź / zbierz</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-[#F5F0E6]">Tab</strong> ekwipunek</span>
          <span aria-hidden="true">·</span>
          <span><strong className="text-[#F5F0E6]">Q</strong> budowanie</span>
        </div>
      </div>
    </div>
  );
};

interface PauseOverlayProps {
  snap: HudSnapshot;
  onResume: () => void;
  onSave: () => void;
  onSkipToDawn: () => void;
  onToggleCreative: () => void;
  onToggleMute: () => void;
  onResetWorld: () => void;
  onReturnToMenu: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  snap,
  onResume,
  onSave,
  onSkipToDawn,
  onToggleCreative,
  onToggleMute,
  onResetWorld,
  onReturnToMenu,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const savedLabel = snap.lastSavedAt
    ? new Date(snap.lastSavedAt).toLocaleTimeString('pl-PL', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Brak zapisu';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(12,10,8,0.68)] p-4">
      <div className="w-full max-w-md bg-[rgba(22,19,16,0.96)] border border-[rgba(245,240,230,0.16)] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-[#F5F0E6]">Pauza</h2>
          <span className="text-xs text-[#B8AE9E] tabular-nums">
            Slot {snap.activeSaveSlot + 1} · Dzień {snap.dayCount} · {snap.timeLabel}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] font-display font-semibold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Wróć do gry
          </button>

          <button
            type="button"
            onClick={onSave}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] hover:bg-[rgba(58,50,42,0.95)] border border-[rgba(245,240,230,0.12)] text-sm text-[#F5F0E6] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Save className="w-4 h-4 text-[#E0A446]" />
              Zapisz grę (Slot {snap.activeSaveSlot + 1})
            </span>
            <span className="text-xs text-[#B8AE9E] tabular-nums">{savedLabel}</span>
          </button>

          <button
            type="button"
            onClick={onSkipToDawn}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] hover:bg-[rgba(58,50,42,0.95)] border border-[rgba(245,240,230,0.12)] text-sm text-[#F5F0E6] transition-colors cursor-pointer"
          >
            <Sunrise className="w-4 h-4 text-[#E0A446]" />
            Przewiń do świtu
          </button>

          <button
            type="button"
            onClick={onToggleCreative}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] hover:bg-[rgba(58,50,42,0.95)] border border-[rgba(245,240,230,0.12)] text-sm text-[#F5F0E6] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E0A446]" />
              Tryb kreatywny
            </span>
            <span
              className={`text-xs font-semibold ${
                snap.isCreative ? 'text-[#CBE8C2]' : 'text-[#B8AE9E]'
              }`}
            >
              {snap.isCreative ? 'Włączony' : 'Wyłączony'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] hover:bg-[rgba(58,50,42,0.95)] border border-[rgba(245,240,230,0.12)] text-sm text-[#F5F0E6] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {snap.muted ? (
                <VolumeX className="w-4 h-4 text-[#B8AE9E]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#E0A446]" />
              )}
              Dźwięki gry
            </span>
            <span className="text-xs text-[#B8AE9E]">
              {snap.muted ? 'Wyciszone' : 'Włączone'}
            </span>
          </button>

          <button
            type="button"
            onClick={onReturnToMenu}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[rgba(48,42,36,0.95)] hover:bg-[rgba(66,58,48,0.98)] border border-[rgba(224,164,70,0.34)] text-sm font-semibold text-[#F7DC88] transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#E0A446]" />
            Zapisz i wróć do menu głównego
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D96452]/12 hover:bg-[#D96452]/22 border border-[#D96452]/35 text-sm text-[#F4A193] transition-colors cursor-pointer mt-1"
            >
              <RotateCcw className="w-4 h-4" />
              Zresetuj ten slot
            </button>
          ) : (
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetWorld();
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#D96452] hover:bg-[#e37362] text-[#181512] font-semibold text-sm transition-colors cursor-pointer"
              >
                Potwierdź reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] border border-[rgba(245,240,230,0.14)] text-sm text-[#F5F0E6] cursor-pointer"
              >
                Anuluj
              </button>
            </div>
          )}
        </div>

        {/* Compact Controls Reference */}
        <div className="mt-5 pt-4 border-t border-[rgba(245,240,230,0.1)] grid grid-cols-2 gap-y-1.5 gap-x-4 text-xs text-[#B8AE9E]">
          <div><strong className="text-[#F5F0E6]">WASD / Shift</strong> Ruch / sterowanie statkiem</div>
          <div><strong className="text-[#F5F0E6]">Spacja</strong> Skok / Armata na statku</div>
          <div><strong className="text-[#F5F0E6]">C / V (Statek)</strong> Kamera 3. os. / miejsce</div>
          <div><strong className="text-[#F5F0E6]">E / .</strong> Zbierz / wejdź / gwizd na konia</div>
          <div><strong className="text-[#F5F0E6]">LPM</strong> Atak / pistolet / mapa skarbów</div>
          <div><strong className="text-[#F5F0E6]">Tab / I</strong> Plecak, Crafting i Ulepszenia</div>
          <div><strong className="text-[#F5F0E6]">Q / X C V</strong> Buduj / Podłoga / Schody / Dach</div>
          <div><strong className="text-[#F5F0E6]">R / B / G</strong> Obrót / Wyburz / Edycja</div>
        </div>
      </div>
    </div>
  );
};

interface DeathOverlayProps {
  snap: HudSnapshot;
  onRespawn: () => void;
  onReturnToTitle: () => void;
}

export const DeathOverlay: React.FC<DeathOverlayProps> = ({
  snap,
  onRespawn,
  onReturnToTitle,
}) => {
  const stats = snap.deathStats ?? {
    daysSurvived: snap.dayCount,
    skeletonsSlain: snap.achievements.stats.skeletonsSlain,
    buildsPlaced: snap.achievements.stats.buildsPlaced,
    animalsHunted: snap.achievements.stats.animalsHunted,
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(18,8,8,0.82)] p-4">
      <div className="w-full max-w-md bg-[rgba(24,18,16,0.97)] border border-[#D96452]/45 rounded-2xl p-6 shadow-2xl text-center">
        <div className="w-12 h-12 rounded-xl bg-[#D96452]/18 border border-[#D96452]/45 flex items-center justify-center mx-auto mb-3">
          <Skull className="w-6 h-6 text-[#F4A193]" />
        </div>
        <h2 className="font-display text-3xl font-bold text-[#F5F0E6]">Poległeś na wyspie</h2>
        <p className="mt-1.5 text-sm text-[#FAD1CA]">
          {snap.deathCause ?? 'Wyczerpanie sił na archipelagu'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 text-left">
          <div className="bg-[rgba(36,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-[#B8AE9E]">Przeżyte dni</div>
            <div className="font-display text-lg font-bold text-[#F5F0E6] tabular-nums">
              {stats.daysSurvived}
            </div>
          </div>
          <div className="bg-[rgba(36,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-[#B8AE9E]">Pokonane szkielety</div>
            <div className="font-display text-lg font-bold text-[#F5F0E6] tabular-nums">
              {stats.skeletonsSlain}
            </div>
          </div>
          <div className="bg-[rgba(36,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-[#B8AE9E]">Postawione budowle</div>
            <div className="font-display text-lg font-bold text-[#F5F0E6] tabular-nums">
              {stats.buildsPlaced}
            </div>
          </div>
          <div className="bg-[rgba(36,28,24,0.88)] border border-[rgba(245,240,230,0.1)] rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-[#B8AE9E]">Upolowane zwierzęta</div>
            <div className="font-display text-lg font-bold text-[#F5F0E6] tabular-nums">
              {stats.animalsHunted}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRespawn}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E0A446] hover:bg-[#EBB45B] text-[#181512] font-display font-semibold text-sm transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Odrodź się przy bezpiecznym brzegu
          </button>
          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[rgba(40,35,30,0.9)] hover:bg-[rgba(58,50,42,0.95)] border border-[rgba(245,240,230,0.14)] text-sm text-[#F5F0E6] transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#E0A446]" />
            Wróć do menu głównego
          </button>
        </div>
      </div>
    </div>
  );
};
