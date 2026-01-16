"use client";

import { useEffect, useRef, useState } from "react";
import { AudioEngine, AudioSourceType } from "@/lib/engine/AudioEngine";
import { RenderEngine } from "@/lib/engine/RenderEngine";
import { MidiEngine } from "@/lib/engine/MidiEngine";
import { PresetEngine } from "@/lib/engine/PresetEngine";
import { generateRandomPreset } from "@/lib/engine/Randomize";
import { RaymarchBlobsLayer } from "@/lib/layers/RaymarchBlobsLayer";
import { RandomObjectsLayer } from "@/lib/layers/RandomObjectsLayer";
import { ParticlesLayer } from "@/lib/layers/ParticlesLayer";
import { PostFxChain } from "@/lib/layers/PostFxChain";
import { FrameInputs, Preset } from "@/lib/types";
import { useVisualizerStore } from "@/lib/store/visualizerStore";

export default function Visualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const renderEngineRef = useRef<RenderEngine | null>(null);
  const midiEngineRef = useRef<MidiEngine | null>(null);
  const presetEngineRef = useRef<PresetEngine | null>(null);
  const postFxChainRef = useRef<PostFxChain | null>(null);
  const clockRef = useRef<number>(0);

  const [audioStarted, setAudioStarted] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [showControls, setShowControls] = useState(false);

  const store = useVisualizerStore();

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize engines
    const renderEngine = new RenderEngine(canvasRef.current);
    renderEngineRef.current = renderEngine;

    const midiEngine = new MidiEngine();
    midiEngineRef.current = midiEngine;
    midiEngine.init();

    const presetEngine = new PresetEngine();
    presetEngineRef.current = presetEngine;
    setPresets(presetEngine.list());

    // Initialize layers
    const raymarchLayer = new RaymarchBlobsLayer();
    const objectsLayer = new RandomObjectsLayer();
    const particlesLayer = new ParticlesLayer();

    renderEngine.addLayer("raymarchBlobs", raymarchLayer);
    renderEngine.addLayer("randomObjects", objectsLayer);
    renderEngine.addLayer("particles", particlesLayer);

    // Initialize post-processing
    const postFxChain = new PostFxChain(
      renderEngine.getRenderer(),
      renderEngine.getScene(),
      renderEngine.getCamera(),
      store.postFx
    );
    postFxChainRef.current = postFxChain;

    // Subscribe to layer changes
    let previousLayers = [...store.activeLayers];
    const unsubscribe = useVisualizerStore.subscribe((state) => {
      const currentLayers = state.activeLayers;
      if (JSON.stringify(currentLayers) !== JSON.stringify(previousLayers)) {
        if (renderEngineRef.current) {
          const allLayers = ["raymarchBlobs", "randomObjects", "particles"];
          allLayers.forEach((layerName) => {
            if (currentLayers.includes(layerName)) {
              renderEngineRef.current?.enableLayer(layerName);
            } else {
              renderEngineRef.current?.disableLayer(layerName);
            }
          });
        }
        previousLayers = [...currentLayers];
      }
    });

    // Don't start the built-in render loop, we'll handle it manually
    // renderEngine.start(() => getFrameInputs());

    // Custom render loop with post-processing
    const animate = () => {
      requestAnimationFrame(animate);

      const inputs = getFrameInputs();

      // Update all layers
      if (renderEngineRef.current) {
        const layers = renderEngineRef.current.getLayers();
        layers.forEach((layer) => {
          if (layer.enabled) {
            layer.update(inputs);
          }
        });
      }

      // Update post-processing config
      if (postFxChainRef.current) {
        postFxChainRef.current.updateConfig(store.postFx, inputs.time);
        postFxChainRef.current.render();
      }
    };

    animate();

    return () => {
      unsubscribe();
      renderEngine.dispose();
      midiEngine.dispose();
      postFxChain.dispose();
      if (audioEngineRef.current) {
        audioEngineRef.current.dispose();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getFrameInputs = (): FrameInputs => {
    clockRef.current += 1 / 30;

    const audioData = audioEngineRef.current
      ? audioEngineRef.current.getAudioData()
      : {
          fft: new Uint8Array(0),
          bands: { sub: 0, bass: 0, lowMid: 0, mid: 0, highMid: 0, treble: 0 },
          rms: 0,
          peak: 0,
          beat: false,
        };

    const midiData = midiEngineRef.current
      ? midiEngineRef.current.getAllCCValues()
      : {};

    return {
      time: clockRef.current,
      delta: 1 / 30,
      resolution: [1920, 1080],
      audio: audioData,
      midi: midiData,
    };
  };

  const handleStartAudio = () => {
    const audioEngine = new AudioEngine();
    audioEngineRef.current = audioEngine;

    audioEngine
      .init("mic")
      .then(() => {
        setAudioStarted(true);
        store.setAudioActive(true);
      })
      .catch((error) => {
        console.error("Failed to start audio:", error);
        alert("Failed to start audio. Please check microphone permissions.");
      });
  };

  const handleGenerate = () => {
    const randomPreset = generateRandomPreset();
    if (presetEngineRef.current) {
      presetEngineRef.current.save(randomPreset);
      setPresets(presetEngineRef.current.list());
    }
    loadPreset(randomPreset);
  };

  const handlePresetSelect = (presetName: string) => {
    if (!presetName || !presetEngineRef.current) return;

    const preset = presetEngineRef.current.load(presetName);
    if (preset) {
      loadPreset(preset);
      setSelectedPreset(presetName);
    }
  };

  const loadPreset = (preset: Preset) => {
    store.loadPreset(preset);

    // Update layers
    if (renderEngineRef.current) {
      const allLayers = ["raymarchBlobs", "randomObjects", "particles"];

      allLayers.forEach((layerName) => {
        if (preset.activeLayers.includes(layerName)) {
          renderEngineRef.current?.enableLayer(layerName);
        } else {
          renderEngineRef.current?.disableLayer(layerName);
        }
      });
    }

    // Update post-processing
    if (postFxChainRef.current) {
      postFxChainRef.current.updateConfig(preset.postFx, clockRef.current);
    }
  };

  const handleSavePreset = () => {
    const name = prompt("Enter preset name:");
    if (!name || !presetEngineRef.current) return;

    const preset: Preset = {
      name,
      activeLayers: store.activeLayers,
      layerParams: store.layerParams,
      postFx: store.postFx,
      camera: store.camera,
      midiMappings: store.midiMappings,
    };

    presetEngineRef.current.save(preset);
    setPresets(presetEngineRef.current.list());
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden">
      {/* Canvas for Three.js rendering */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />


      {/* UI Overlay */}
      {store.uiVisible && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Top Left - Audio Controls */}
          <div className="absolute top-4 left-4 pointer-events-auto">
            <div className="bg-black/20 backdrop-blur-sm p-4 space-y-2 border border-cyan/20">
              {!audioStarted ? (
                <button
                  onClick={handleStartAudio}
                  className="px-4 py-2 bg-cyan text-black font-mono text-sm font-bold hover:bg-cyan-glow transition-colors"
                >
                  START AUDIO
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-500 font-mono text-sm">
                      AUDIO ACTIVE
                    </span>
                  </div>
                  {/* Audio meters placeholder */}
                  <div className="flex space-x-1">
                    {["S", "B", "LM", "M", "HM", "T"].map((label, i) => (
                      <div key={i} className="flex flex-col items-center">
                        <div className="w-4 h-16 bg-cyan/20 border border-cyan/40"></div>
                        <span className="text-cyan/60 text-[8px] mt-1">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Right - Preset Controls */}
          <div className="absolute top-4 right-4 pointer-events-auto">
            <div className="bg-black/20 backdrop-blur-sm p-4 space-y-2 border border-cyan/20 min-w-[200px]">
              <button
                onClick={handleGenerate}
                className="w-full px-6 py-3 bg-cyan text-black font-mono text-sm font-bold hover:bg-cyan-glow transition-colors shadow-lg shadow-cyan/30"
              >
                RANDOMIZE
              </button>
              <select
                value={selectedPreset}
                onChange={(e) => handlePresetSelect(e.target.value)}
                className="w-full px-4 py-2 bg-black/40 text-cyan font-mono text-sm border border-cyan/40"
              >
                <option value="">Select Preset</option>
                {presets.map((preset) => (
                  <option key={preset.name} value={preset.name}>
                    {preset.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleSavePreset}
                className="w-full px-4 py-2 bg-transparent text-cyan/70 font-mono text-xs hover:text-cyan transition-colors border border-cyan/30"
              >
                SAVE PRESET
              </button>
              <button
                onClick={() => setShowControls(!showControls)}
                className="w-full px-4 py-2 bg-cyan/10 text-cyan/80 font-mono text-xs hover:bg-cyan/20 transition-colors border border-cyan/30"
              >
                {showControls ? "HIDE CONTROLS" : "SHOW CONTROLS"}
              </button>
            </div>
          </div>

          {/* Left Side - Control Panel */}
          {showControls && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto max-h-[80vh] overflow-y-auto">
              <div className="bg-black/30 backdrop-blur-sm p-4 space-y-4 border border-cyan/20 min-w-[280px]">
                <h3 className="text-cyan font-mono text-sm font-bold border-b border-cyan/30 pb-2">
                  LAYER CONTROLS
                </h3>

                {/* Layer Toggles */}
                <div className="space-y-2">
                  <label className="flex items-center justify-between">
                    <span className="text-cyan/70 font-mono text-xs">Raymarch Blobs</span>
                    <input
                      type="checkbox"
                      checked={store.activeLayers.includes("raymarchBlobs")}
                      onChange={() => store.toggleLayer("raymarchBlobs")}
                      className="w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-cyan/70 font-mono text-xs">3D Objects</span>
                    <input
                      type="checkbox"
                      checked={store.activeLayers.includes("randomObjects")}
                      onChange={() => store.toggleLayer("randomObjects")}
                      className="w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-cyan/70 font-mono text-xs">Particles</span>
                    <input
                      type="checkbox"
                      checked={store.activeLayers.includes("particles")}
                      onChange={() => store.toggleLayer("particles")}
                      className="w-4 h-4"
                    />
                  </label>
                </div>

                {/* Post-FX Controls */}
                <h3 className="text-cyan font-mono text-sm font-bold border-b border-cyan/30 pb-2 pt-2">
                  POST EFFECTS
                </h3>

                <div className="space-y-3">
                  {/* Bloom */}
                  <div className="space-y-1">
                    <label className="flex items-center justify-between">
                      <span className="text-cyan/70 font-mono text-xs">Bloom</span>
                      <input
                        type="checkbox"
                        checked={store.postFx.bloom.enabled}
                        onChange={(e) =>
                          store.setPostFxParam("bloom", "enabled", e.target.checked)
                        }
                        className="w-4 h-4"
                      />
                    </label>
                    {store.postFx.bloom.enabled && (
                      <div className="pl-2 space-y-1">
                        <label className="flex items-center justify-between text-[10px]">
                          <span className="text-cyan/50">Strength</span>
                          <input
                            type="range"
                            min="0"
                            max="3"
                            step="0.1"
                            value={store.postFx.bloom.strength}
                            onChange={(e) =>
                              store.setPostFxParam("bloom", "strength", parseFloat(e.target.value))
                            }
                            className="w-32"
                          />
                          <span className="text-cyan/50 w-8 text-right">{store.postFx.bloom.strength.toFixed(1)}</span>
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Chromatic Aberration */}
                  <div className="space-y-1">
                    <label className="flex items-center justify-between">
                      <span className="text-cyan/70 font-mono text-xs">Chromatic AB</span>
                      <input
                        type="checkbox"
                        checked={store.postFx.chromaticAberration.enabled}
                        onChange={(e) =>
                          store.setPostFxParam("chromaticAberration", "enabled", e.target.checked)
                        }
                        className="w-4 h-4"
                      />
                    </label>
                    {store.postFx.chromaticAberration.enabled && (
                      <div className="pl-2">
                        <label className="flex items-center justify-between text-[10px]">
                          <span className="text-cyan/50">Offset</span>
                          <input
                            type="range"
                            min="0"
                            max="5"
                            step="0.1"
                            value={store.postFx.chromaticAberration.offset}
                            onChange={(e) =>
                              store.setPostFxParam("chromaticAberration", "offset", parseFloat(e.target.value))
                            }
                            className="w-32"
                          />
                          <span className="text-cyan/50 w-8 text-right">{store.postFx.chromaticAberration.offset.toFixed(1)}</span>
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Film Grain */}
                  <div className="space-y-1">
                    <label className="flex items-center justify-between">
                      <span className="text-cyan/70 font-mono text-xs">Film Grain</span>
                      <input
                        type="checkbox"
                        checked={store.postFx.filmGrain.enabled}
                        onChange={(e) =>
                          store.setPostFxParam("filmGrain", "enabled", e.target.checked)
                        }
                        className="w-4 h-4"
                      />
                    </label>
                    {store.postFx.filmGrain.enabled && (
                      <div className="pl-2">
                        <label className="flex items-center justify-between text-[10px]">
                          <span className="text-cyan/50">Amount</span>
                          <input
                            type="range"
                            min="0"
                            max="0.3"
                            step="0.01"
                            value={store.postFx.filmGrain.amount}
                            onChange={(e) =>
                              store.setPostFxParam("filmGrain", "amount", parseFloat(e.target.value))
                            }
                            className="w-32"
                          />
                          <span className="text-cyan/50 w-8 text-right">{store.postFx.filmGrain.amount.toFixed(2)}</span>
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Vignette */}
                  <div className="space-y-1">
                    <label className="flex items-center justify-between">
                      <span className="text-cyan/70 font-mono text-xs">Vignette</span>
                      <input
                        type="checkbox"
                        checked={store.postFx.vignette.enabled}
                        onChange={(e) =>
                          store.setPostFxParam("vignette", "enabled", e.target.checked)
                        }
                        className="w-4 h-4"
                      />
                    </label>
                    {store.postFx.vignette.enabled && (
                      <div className="pl-2">
                        <label className="flex items-center justify-between text-[10px]">
                          <span className="text-cyan/50">Darkness</span>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={store.postFx.vignette.darkness}
                            onChange={(e) =>
                              store.setPostFxParam("vignette", "darkness", parseFloat(e.target.value))
                            }
                            className="w-32"
                          />
                          <span className="text-cyan/50 w-8 text-right">{store.postFx.vignette.darkness.toFixed(2)}</span>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Right - UI Toggle */}
          <div className="absolute bottom-4 right-4 pointer-events-auto">
            <button
              onClick={store.toggleUI}
              className="px-4 py-2 bg-black/20 backdrop-blur-sm text-cyan/50 font-mono text-xs hover:text-cyan transition-colors border border-cyan/20"
            >
              HIDE UI
            </button>
          </div>

          {/* Bottom Center - Info */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
            <div className="bg-black/20 backdrop-blur-sm px-6 py-2 border border-cyan/20">
              <p className="text-cyan font-mono text-xs">
                FLAYSHualizer v0.1.0 | 30 FPS | WebGL2
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hidden UI Toggle (when UI is hidden) */}
      {!store.uiVisible && (
        <button
          onClick={store.toggleUI}
          className="absolute top-4 right-4 px-3 py-2 bg-black/40 text-cyan/30 font-mono text-xs hover:text-cyan hover:bg-black/60 transition-colors border border-cyan/10"
        >
          SHOW UI
        </button>
      )}
    </div>
  );
}
