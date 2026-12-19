import { useEffect, useRef, useState } from 'react';
import { BrzegEngine } from './game/engine';
import type { HudSnapshot } from './game/types';
import { GameHUD } from './components/GameHUD';
import { InventoryModal } from './components/InventoryModal';
import { ChestModal } from './components/ChestModal';
import { StationModal } from './components/StationModal';
import { DeathOverlay, PauseOverlay, StartOverlay } from './components/StartAndPauseOverlay';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BrzegEngine | null>(null);
  const [snap, setSnap] = useState<HudSnapshot | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    try {
      const engine = new BrzegEngine(el, (nextSnap) => {
        setSnap(nextSnap);
      });
      engineRef.current = engine;
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : 'Nie udało się uruchomić grafiki 3D (WebGL).'
      );
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#181512] text-[#F5F0E6] p-6">
        <div className="max-w-md bg-[rgba(32,28,24,0.95)] border border-[rgba(245,240,230,0.16)] rounded-2xl p-6 text-center">
          <h1 className="font-display text-2xl font-bold">Brzeg</h1>
          <p className="mt-2 text-sm text-[#B8AE9E]">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#181512]">
      {/* Dedicated empty ref container for Three.js WebGL canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {snap?.screen === 'title' && (
        <StartOverlay
          snap={snap}
          onStartSlot={(slot, creative) => engineRef.current?.startNewGameInSlot(slot, creative)}
          onContinueSlot={(slot) => engineRef.current?.continueSavedSlot(slot)}
          onDeleteSlot={(slot) => engineRef.current?.deleteSaveSlot(slot)}
        />
      )}

      {snap?.screen === 'playing' && (
        <GameHUD
          snap={snap}
          onSelectHotbar={(idx) => engineRef.current?.selectHotbar(idx)}
          onSetBuildTab={(tab) => engineRef.current?.setBuildTab(tab)}
          onSetBuildPiece={(piece) => engineRef.current?.setBuildPiece(piece)}
          onSetBuildPieceVariant={(variant) => engineRef.current?.setBuildPieceVariant(variant)}
          onSetBuildOtherItem={(item) => engineRef.current?.setBuildOtherItem(item)}
          onSetBuildMaterial={(mat) => engineRef.current?.setBuildMaterial(mat)}
          onOpenInventory={(tab) => engineRef.current?.toggleInventory(tab)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onRequestLock={() => engineRef.current?.requestPointerLock()}
          onSendChat={() => {}}
          onCloseChat={() => {}}
        />
      )}

      {snap?.screen === 'inventory' && (
        <InventoryModal
          snap={snap}
          onClose={() => engineRef.current?.toggleInventory()}
          onSetTab={(tab) => engineRef.current?.setInventoryTab(tab)}
          onMoveSlot={(from, to) => engineRef.current?.moveSlot(from, to)}
          onQuickTransferSlot={(idx) => engineRef.current?.quickTransferInventorySlot(idx)}
          onDropSlot={(idx) => engineRef.current?.dropSlot(idx)}
          onEatSlot={(idx) => engineRef.current?.eatFromSlot(idx)}
          onCraft={(id) => engineRef.current?.craft(id)}
          onSpawnCreativeItem={(id) => engineRef.current?.spawnCreativeItem(id)}
          onUnlockUpgrade={(id) => engineRef.current?.unlockUpgrade(id)}
        />
      )}

      {snap?.screen === 'chest' && (
        <ChestModal
          snap={snap}
          onClose={() => engineRef.current?.closeChest()}
          onMove={(fs, fi, ts, ti) =>
            engineRef.current?.moveBetweenChestAndPlayer(fs, fi, ts, ti)
          }
          onQuickTransfer={(src, idx) =>
            engineRef.current?.quickTransferChestSlot(src, idx)
          }
        />
      )}

      {snap?.screen === 'station' && (
        <StationModal
          snap={snap}
          onCraft={(id) => engineRef.current?.craft(id)}
          onClose={() => engineRef.current?.closeStation()}
        />
      )}

      {snap?.screen === 'paused' && (
        <PauseOverlay
          snap={snap}
          onResume={() => engineRef.current?.resumeGame()}
          onSave={() => engineRef.current?.saveToStorage(false)}
          onSkipToDawn={() => engineRef.current?.skipToDawn()}
          onToggleCreative={() => engineRef.current?.toggleCreativeMode()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onResetWorld={() => engineRef.current?.resetSavedWorld()}
          onReturnToMenu={() => engineRef.current?.returnToMenu()}
        />
      )}

      {snap?.screen === 'dead' && (
        <DeathOverlay
          snap={snap}
          onRespawn={() => engineRef.current?.respawnAfterDeath()}
          onReturnToTitle={() => engineRef.current?.returnToTitleFromDeath()}
        />
      )}
    </div>
  );
}
