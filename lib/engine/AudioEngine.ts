import { AudioData, AudioBands } from "../types";

export type AudioSourceType = "screen" | "mic";

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private fftSize: number = 2048;
  private dataArray: Uint8Array | null = null;
  private smoothingFactor: number = 0.3;
  private lastBeatTime: number = 0;
  private beatCooldown: number = 300; // ms

  // Smoothed values
  private smoothedBands: AudioBands = {
    sub: 0,
    bass: 0,
    lowMid: 0,
    mid: 0,
    highMid: 0,
    treble: 0,
  };

  async init(sourceType: AudioSourceType): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      if (sourceType === "screen") {
        // Prefer getDisplayMedia for screen/tab audio
        this.mediaStream = await (navigator.mediaDevices as any).getDisplayMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
          video: false,
        });
      } else {
        // Fallback to microphone
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      }

      if (!this.mediaStream) {
        throw new Error("Media stream is null");
      }

      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.8;

      source.connect(this.analyser);

      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      console.log("AudioEngine initialized with", sourceType);
    } catch (error) {
      console.error("Failed to initialize AudioEngine:", error);
      throw error;
    }
  }

  getAudioData(): AudioData {
    if (!this.analyser || !this.dataArray) {
      return {
        fft: new Uint8Array(0),
        bands: { sub: 0, bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 },
        rms: 0,
        peak: 0,
        beat: false,
      };
    }

    // @ts-ignore - AnalyserNode type mismatch
    this.analyser.getByteFrequencyData(this.dataArray);

    const bands = this.calculateBands();
    const rms = this.calculateRMS();
    const peak = this.calculatePeak();
    const beat = this.detectBeat(bands.bass);

    // Smooth the bands
    this.smoothedBands.sub = this.lerp(this.smoothedBands.sub, bands.sub, this.smoothingFactor);
    this.smoothedBands.bass = this.lerp(this.smoothedBands.bass, bands.bass, this.smoothingFactor);
    this.smoothedBands.lowMid = this.lerp(this.smoothedBands.lowMid, bands.lowMid, this.smoothingFactor);
    this.smoothedBands.mid = this.lerp(this.smoothedBands.mid, bands.mid, this.smoothingFactor);
    this.smoothedBands.highMid = this.lerp(this.smoothedBands.highMid, bands.highMid, this.smoothingFactor);
    this.smoothedBands.treble = this.lerp(this.smoothedBands.treble, bands.treble, this.smoothingFactor);

    return {
      fft: this.dataArray,
      bands: { ...this.smoothedBands },
      rms,
      peak,
      beat,
    };
  }

  private calculateBands(): AudioBands {
    if (!this.analyser || !this.dataArray) {
      return { sub: 0, bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 };
    }

    const sampleRate = this.audioContext!.sampleRate;
    const binCount = this.analyser.frequencyBinCount;
    const binWidth = sampleRate / (this.fftSize);

    const getBandEnergy = (startFreq: number, endFreq: number): number => {
      const startBin = Math.floor(startFreq / binWidth);
      const endBin = Math.floor(endFreq / binWidth);
      let sum = 0;
      let count = 0;

      for (let i = startBin; i <= endBin && i < binCount; i++) {
        sum += this.dataArray![i];
        count++;
      }

      return count > 0 ? sum / count / 255 : 0;
    };

    return {
      sub: getBandEnergy(20, 60),
      bass: getBandEnergy(60, 250),
      lowMid: getBandEnergy(250, 500),
      mid: getBandEnergy(500, 2000),
      highMid: getBandEnergy(2000, 6000),
      treble: getBandEnergy(6000, 20000),
    };
  }

  private calculateRMS(): number {
    if (!this.dataArray) return 0;

    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      const normalized = this.dataArray[i] / 255;
      sum += normalized * normalized;
    }

    return Math.sqrt(sum / this.dataArray.length);
  }

  private calculatePeak(): number {
    if (!this.dataArray) return 0;

    let max = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      max = Math.max(max, this.dataArray[i]);
    }

    return max / 255;
  }

  private detectBeat(bassEnergy: number): boolean {
    const now = performance.now();
    const timeSinceLastBeat = now - this.lastBeatTime;

    if (bassEnergy > 0.7 && timeSinceLastBeat > this.beatCooldown) {
      this.lastBeatTime = now;
      return true;
    }

    return false;
  }

  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  dispose(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
    }

    if (this.audioContext) {
      this.audioContext.close();
    }

    this.analyser = null;
    this.audioContext = null;
    this.mediaStream = null;
    this.dataArray = null;
  }
}
