export class MidiEngine {
  private midiAccess: MIDIAccess | null = null;
  private ccValues: Map<number, number> = new Map();
  private onCCCallback: ((cc: number, value: number) => void) | null = null;

  async init(): Promise<void> {
    if (typeof navigator === "undefined" || !navigator.requestMIDIAccess) {
      console.warn("Web MIDI API not supported");
      return;
    }

    try {
      this.midiAccess = await navigator.requestMIDIAccess();

      this.midiAccess.inputs.forEach((input) => {
        input.onmidimessage = this.handleMidiMessage.bind(this);
        console.log("MIDI input connected:", input.name);
      });

      console.log("MidiEngine initialized");
    } catch (error) {
      console.error("Failed to initialize MIDI:", error);
    }
  }

  private handleMidiMessage(event: MIDIMessageEvent): void {
    const data = event.data;
    if (!data || data.length < 3) return;
    const [status, cc, value] = data;

    // Control Change messages (status 176-191, or 0xB0-0xBF)
    if (status >= 176 && status <= 191) {
      this.ccValues.set(cc, value);

      if (this.onCCCallback) {
        this.onCCCallback(cc, value);
      }
    }
  }

  getCCValue(cc: number): number {
    return this.ccValues.get(cc) || 0;
  }

  getNormalizedCCValue(cc: number): number {
    return this.getCCValue(cc) / 127;
  }

  getMappedCCValue(cc: number, min: number, max: number): number {
    const normalized = this.getNormalizedCCValue(cc);
    return min + normalized * (max - min);
  }

  onCC(callback: (cc: number, value: number) => void): void {
    this.onCCCallback = callback;
  }

  getAllCCValues(): Record<string, number> {
    const values: Record<string, number> = {};
    this.ccValues.forEach((value, cc) => {
      values[`cc${cc}`] = value / 127;
    });
    return values;
  }

  dispose(): void {
    if (this.midiAccess) {
      this.midiAccess.inputs.forEach((input) => {
        input.onmidimessage = null;
      });
    }
    this.midiAccess = null;
    this.ccValues.clear();
    this.onCCCallback = null;
  }
}
