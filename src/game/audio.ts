class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private noiseBurst(
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    volume: number,
    q = 1.2
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / length) * 4.5);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    filter.Q.setValueAtTime(q, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playWoodHit(): void {
    const jitter = 0.92 + Math.random() * 0.16;
    this.tone(175 * jitter, 78 * jitter, 0.11, 'triangle', 0.18);
    this.noiseBurst(0.075, 950 * jitter, 'bandpass', 0.12, 1.8);
  }

  playTreeFall(): void {
    this.tone(130, 42, 0.42, 'sawtooth', 0.14);
    this.noiseBurst(0.45, 420, 'lowpass', 0.16, 0.9);
  }

  playRockHit(isOre = false): void {
    const jitter = 0.9 + Math.random() * 0.2;
    this.noiseBurst(0.07, 1900 * jitter, 'bandpass', 0.14, 2.2);
    if (isOre) {
      this.tone(760 * jitter, 520 * jitter, 0.14, 'sine', 0.1);
      this.tone(1140 * jitter, 880 * jitter, 0.1, 'triangle', 0.06);
    } else {
      this.tone(240 * jitter, 110 * jitter, 0.09, 'triangle', 0.12);
    }
  }

  playPickup(): void {
    const jitter = 0.95 + Math.random() * 0.1;
    this.noiseBurst(0.06, 1600, 'highpass', 0.06, 0.8);
    this.tone(420 * jitter, 640 * jitter, 0.08, 'sine', 0.08);
  }

  playBuild(): void {
    this.tone(210, 140, 0.09, 'triangle', 0.16);
    this.tone(330, 260, 0.06, 'sine', 0.08, 0.03);
    this.noiseBurst(0.06, 800, 'bandpass', 0.1, 1.2);
  }

  playEditTick(): void {
    this.tone(540, 620, 0.045, 'sine', 0.06);
  }

  playEditConfirm(): void {
    this.tone(440, 660, 0.08, 'triangle', 0.1);
    this.tone(660, 880, 0.09, 'sine', 0.07, 0.05);
  }

  playDemolish(): void {
    this.tone(160, 55, 0.22, 'sawtooth', 0.12);
    this.noiseBurst(0.22, 600, 'lowpass', 0.15, 0.9);
  }

  playDoor(open: boolean): void {
    this.tone(open ? 190 : 250, open ? 280 : 165, 0.14, 'triangle', 0.11);
  }

  playLockInstall(): void {
    this.tone(587, 587, 0.08, 'sine', 0.12);
    this.tone(880, 880, 0.12, 'triangle', 0.12, 0.07);
    this.tone(1174, 1174, 0.16, 'sine', 0.1, 0.14);
  }

  playLockToggle(): void {
    this.tone(680, 520, 0.06, 'square', 0.05);
    this.tone(920, 740, 0.07, 'triangle', 0.08, 0.05);
  }

  playLockedDenied(): void {
    this.tone(190, 145, 0.08, 'square', 0.07);
    this.tone(160, 120, 0.1, 'square', 0.07, 0.09);
  }

  playSplash(big = false): void {
    this.noiseBurst(big ? 0.28 : 0.16, big ? 1100 : 1400, 'bandpass', big ? 0.16 : 0.1, 1.1);
    this.tone(big ? 280 : 340, 120, big ? 0.2 : 0.12, 'sine', 0.07);
  }

  playBite(): void {
    this.playSplash(true);
    this.tone(640, 920, 0.09, 'sine', 0.11, 0.04);
  }

  playCatch(): void {
    this.tone(523, 523, 0.08, 'triangle', 0.11);
    this.tone(659, 659, 0.08, 'triangle', 0.11, 0.07);
    this.tone(784, 784, 0.14, 'sine', 0.12, 0.14);
  }

  playTill(): void {
    this.noiseBurst(0.11, 520, 'lowpass', 0.14, 1.0);
    this.tone(130, 82, 0.09, 'triangle', 0.1);
  }

  playEat(): void {
    this.noiseBurst(0.06, 1200, 'bandpass', 0.09, 1.6);
    this.noiseBurst(0.06, 1000, 'bandpass', 0.08, 1.6);
    this.tone(360, 480, 0.09, 'sine', 0.07, 0.08);
  }

  playCraft(): void {
    this.tone(420, 560, 0.07, 'triangle', 0.1);
    this.tone(630, 840, 0.1, 'sine', 0.09, 0.06);
  }

  playSwordSwing(): void {
    this.noiseBurst(0.11, 1800, 'bandpass', 0.12, 1.3);
    this.tone(360, 140, 0.12, 'triangle', 0.07);
  }

  playSkeletonHit(killed = false): void {
    const jitter = 0.9 + Math.random() * 0.2;
    this.noiseBurst(0.08, 1750 * jitter, 'bandpass', 0.16, 2.5);
    this.tone(420 * jitter, 240 * jitter, 0.09, 'square', 0.07);
    if (killed) {
      this.noiseBurst(0.18, 950, 'bandpass', 0.14, 1.6);
      this.tone(310, 110, 0.22, 'triangle', 0.12, 0.04);
    }
  }

  playSkeletonAlert(): void {
    this.tone(185, 130, 0.14, 'sawtooth', 0.06);
    this.noiseBurst(0.1, 1300, 'bandpass', 0.07, 2.2);
  }

  playPlayerHurt(): void {
    this.tone(165, 78, 0.18, 'sawtooth', 0.15);
    this.noiseBurst(0.12, 420, 'lowpass', 0.14, 1.0);
  }

  playFallImpact(): void {
    this.tone(115, 42, 0.22, 'triangle', 0.19);
    this.noiseBurst(0.16, 360, 'lowpass', 0.18, 0.85);
  }

  playFireBurn(): void {
    this.noiseBurst(0.18, 2200, 'highpass', 0.13, 1.4);
    this.tone(240, 155, 0.12, 'sawtooth', 0.08);
  }

  playAchievement(): void {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.11);
    this.tone(659.25, 659.25, 0.09, 'triangle', 0.11, 0.08);
    this.tone(783.99, 783.99, 0.1, 'sine', 0.12, 0.16);
    this.tone(1046.5, 1046.5, 0.22, 'sine', 0.14, 0.24);
  }

  playBowShoot(): void {
    this.tone(240, 110, 0.11, 'triangle', 0.13);
    this.noiseBurst(0.08, 2200, 'highpass', 0.11, 1.4);
  }

  playArrowHit(): void {
    this.tone(310, 140, 0.06, 'square', 0.07);
    this.noiseBurst(0.05, 1450, 'bandpass', 0.12, 2.0);
  }

  playDrink(): void {
    this.tone(290, 440, 0.08, 'sine', 0.09);
    this.tone(330, 520, 0.09, 'sine', 0.09, 0.08);
    this.noiseBurst(0.09, 900, 'bandpass', 0.06, 1.8);
  }

  playBandage(): void {
    this.noiseBurst(0.14, 1500, 'bandpass', 0.09, 1.5);
    this.tone(392, 523, 0.14, 'sine', 0.07, 0.05);
  }

  playSleep(): void {
    this.tone(261.6, 261.6, 0.18, 'sine', 0.08);
    this.tone(329.6, 329.6, 0.18, 'sine', 0.08, 0.12);
    this.tone(392.0, 440.0, 0.28, 'sine', 0.09, 0.24);
  }

  playThunder(): void {
    this.noiseBurst(0.85, 210, 'lowpass', 0.22, 0.7);
    this.tone(92, 34, 0.75, 'sawtooth', 0.14);
  }

  playAnimalHit(killed = false): void {
    const jitter = 0.9 + Math.random() * 0.2;
    this.noiseBurst(0.08, 950 * jitter, 'bandpass', 0.14, 1.5);
    this.tone(240 * jitter, 120 * jitter, 0.11, 'sawtooth', 0.1);
    if (killed) {
      this.tone(180, 72, 0.22, 'triangle', 0.13, 0.05);
    }
  }

  playTrapSnap(): void {
    this.noiseBurst(0.09, 1850, 'bandpass', 0.16, 2.2);
    this.tone(290, 95, 0.12, 'sawtooth', 0.13);
  }

  playDodge(): void {
    this.noiseBurst(0.14, 720, 'bandpass', 0.12, 0.9);
    this.tone(260, 130, 0.12, 'triangle', 0.08);
  }

  playParry(): void {
    this.tone(980, 1480, 0.11, 'triangle', 0.14);
    this.tone(1520, 1180, 0.16, 'sine', 0.12, 0.03);
    this.noiseBurst(0.06, 2800, 'highpass', 0.11, 2.0);
  }

  playCriticalHit(): void {
    this.tone(420, 740, 0.09, 'triangle', 0.13);
    this.noiseBurst(0.08, 2200, 'bandpass', 0.14, 1.8);
  }

  playTreasure(): void {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.12);
    this.tone(659.25, 659.25, 0.09, 'triangle', 0.12, 0.08);
    this.tone(783.99, 783.99, 0.11, 'sine', 0.13, 0.16);
    this.tone(1046.5, 1174.6, 0.24, 'sine', 0.14, 0.24);
  }

  playHorseMount(tamed = false): void {
    this.tone(330, 540, 0.14, 'triangle', 0.12);
    this.tone(480, 390, 0.18, 'sawtooth', 0.06, 0.08);
    if (tamed) {
      this.tone(523, 784, 0.18, 'sine', 0.1, 0.14);
    }
  }

  playHorseStep(): void {
    this.noiseBurst(0.05, 520 + Math.random() * 160, 'bandpass', 0.08, 1.3);
    this.tone(110, 68, 0.06, 'triangle', 0.06);
  }

  playOceanDanger(): void {
    this.tone(210, 145, 0.16, 'sawtooth', 0.12);
    this.noiseBurst(0.18, 420, 'lowpass', 0.12, 1.0);
  }

  playSharkBite(): void {
    this.playSplash(true);
    this.tone(125, 52, 0.24, 'sawtooth', 0.18);
    this.noiseBurst(0.16, 860, 'bandpass', 0.16, 1.4);
  }

  playShiver(): void {
    this.noiseBurst(0.14, 1150, 'bandpass', 0.05, 1.8);
    this.tone(290, 250, 0.08, 'sine', 0.035);
    this.tone(265, 225, 0.08, 'sine', 0.035, 0.08);
  }

  playParagliderOpen(): void {
    this.noiseBurst(0.24, 900, 'bandpass', 0.14, 0.9);
    this.tone(260, 460, 0.16, 'triangle', 0.09);
  }

  playDeath(): void {
    this.tone(220, 92, 0.45, 'sawtooth', 0.14);
    this.tone(164, 68, 0.55, 'triangle', 0.14, 0.12);
    this.noiseBurst(0.32, 340, 'lowpass', 0.14, 0.9);
  }

  playLivestockFeed(): void {
    this.tone(380, 520, 0.1, 'sine', 0.09);
    this.tone(520, 680, 0.11, 'triangle', 0.08, 0.07);
  }

  playLivestockCollect(): void {
    this.tone(440, 590, 0.09, 'triangle', 0.1);
    this.noiseBurst(0.08, 1200, 'bandpass', 0.07, 1.4);
  }

  playLevelUp(): void {
    this.tone(440, 440, 0.08, 'triangle', 0.11);
    this.tone(554.37, 554.37, 0.09, 'triangle', 0.11, 0.07);
    this.tone(659.25, 659.25, 0.1, 'sine', 0.12, 0.14);
    this.tone(880, 880, 0.22, 'sine', 0.13, 0.22);
  }

  playBoatUpgrade(): void {
    this.tone(240, 320, 0.12, 'triangle', 0.12);
    this.noiseBurst(0.14, 1400, 'bandpass', 0.1, 1.3);
    this.tone(523.25, 783.99, 0.2, 'sine', 0.12, 0.1);
  }

  playSharpen(): void {
    this.noiseBurst(0.14, 2900, 'bandpass', 0.12, 3.0);
    this.tone(1120, 1580, 0.14, 'triangle', 0.08);
  }

  playWolfHowl(isAlpha = false): void {
    const base = isAlpha ? 210 : 275;
    this.tone(base, base * 1.68, 0.24, 'triangle', 0.13);
    this.tone(base * 1.68, base * 1.18, 0.56, 'sine', 0.12, 0.22);
    this.noiseBurst(0.45, 720, 'bandpass', 0.05, 2.2);
  }

  playGuardianSlam(): void {
    this.tone(95, 32, 0.42, 'sawtooth', 0.18);
    this.noiseBurst(0.36, 280, 'lowpass', 0.2, 0.75);
  }

  playSpearThrust(): void {
    this.noiseBurst(0.09, 2400, 'bandpass', 0.11, 1.8);
    this.tone(420, 180, 0.09, 'triangle', 0.07);
  }

  playCampfireLight(): void {
    this.noiseBurst(0.18, 1200, 'bandpass', 0.13, 1.4);
    this.tone(240, 390, 0.14, 'triangle', 0.08);
  }

  playCannonFire(): void {
    this.tone(110, 28, 0.45, 'sawtooth', 0.24);
    this.tone(72, 22, 0.52, 'triangle', 0.22, 0.02);
    this.noiseBurst(0.42, 460, 'lowpass', 0.28, 0.8);
    this.noiseBurst(0.18, 1450, 'bandpass', 0.16, 1.2);
  }

  playCannonImpact(waterSplash = false): void {
    if (waterSplash) {
      this.tone(180, 60, 0.24, 'sine', 0.14);
      this.noiseBurst(0.36, 1200, 'bandpass', 0.2, 0.85);
    } else {
      this.tone(95, 30, 0.36, 'sawtooth', 0.2);
      this.noiseBurst(0.32, 620, 'lowpass', 0.22, 0.9);
    }
  }

  playKrakenRoar(): void {
    this.tone(72, 34, 1.35, 'sawtooth', 0.22);
    this.tone(110, 46, 1.15, 'triangle', 0.16, 0.08);
    this.noiseBurst(1.2, 310, 'lowpass', 0.22, 1.1);
  }

  playTentacleSlam(): void {
    this.tone(140, 32, 0.42, 'sawtooth', 0.22);
    this.noiseBurst(0.45, 780, 'bandpass', 0.24, 0.9);
  }

  playDragonRoar(): void {
    this.tone(185, 58, 1.1, 'sawtooth', 0.2);
    this.tone(92, 42, 1.25, 'square', 0.12, 0.05);
    this.noiseBurst(1.3, 920, 'bandpass', 0.26, 0.85);
  }

  playMeteorImpact(): void {
    this.tone(125, 24, 0.55, 'sawtooth', 0.24);
    this.noiseBurst(0.55, 520, 'lowpass', 0.28, 0.7);
  }
}

export const sound = new SoundEngine();
