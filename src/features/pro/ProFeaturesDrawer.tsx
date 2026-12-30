import React, { useState } from 'react';
import {
  X,
  Star,
  Radio,
  Check,
  BellRing,
  Cpu,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Gauge,
  Lock,
  Unlock,
  Fuel,
  Car,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { PitWallLogo } from '../../components/PitWallLogo';
import {
  calculatePitExitRadar,
  calculateCatchProjection,
  getProSettings,
  saveProSettings,
  getProUnlockedState,
  setProUnlockedState,
  ProSettings,
} from './proEngines';
import { MOCK_TIMING_TOWER } from '../../services/api/mockData';
import { ALL_F1_DRIVERS } from '../../services/api/openf1';

interface ProFeaturesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProStatusChange?: (unlocked: boolean, settings: ProSettings) => void;
}

type ProTab = 'radar' | 'catch' | 'settings';

export const ProFeaturesDrawer: React.FC<ProFeaturesDrawerProps> = ({
  isOpen,
  onClose,
  onProStatusChange,
}) => {
  const [activeTab, setActiveTab] = useState<ProTab>('radar');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => getProUnlockedState());
  const [settings, setSettings] = useState<ProSettings>(() => getProSettings());

  // Email notify state
  const [emailInput, setEmailInput] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pitwall_pro_notify_registered') === 'true';
    } catch {
      return false;
    }
  });

  // Radar Interactive State
  const [radarDriver, setRadarDriver] = useState<string>('LEC');
  const [pitLossSec, setPitLossSec] = useState<number>(21.5);

  // Catch Calc Interactive State
  const [targetDriver, setTargetDriver] = useState<string>('VER');
  const [chaserDriver, setChaserDriver] = useState<string>('HAM');
  const [currentGap, setCurrentGap] = useState<number>(3.8);

  if (!isOpen) return null;

  const radarResult = calculatePitExitRadar(radarDriver, pitLossSec, MOCK_TIMING_TOWER);
  const catchResult = calculateCatchProjection(
    targetDriver,
    chaserDriver,
    currentGap,
    52,
    78,
    32,
    8
  );

  const handleToggleUnlocked = () => {
    const next = !isUnlocked;
    triggerHaptic(next ? 'success' : 'medium');
    setIsUnlocked(next);
    setProUnlockedState(next);
    onProStatusChange?.(next, settings);
  };

  const handleUpdateSetting = (key: keyof ProSettings) => {
    triggerHaptic('light');
    const updated = saveProSettings({ [key]: !settings[key] });
    setSettings(updated);
    onProStatusChange?.(isUnlocked, updated);
  };

  const handleNotifyMe = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('success');
    try {
      localStorage.setItem('pitwall_pro_notify_registered', 'true');
      if (emailInput) {
        localStorage.setItem('pitwall_pro_notify_email', emailInput);
      }
    } catch {
      // ignore
    }
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-950 border border-slate-200 dark:border-amber-500/30 rounded-t-3xl sm:rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[92vh] overflow-y-auto transition-colors duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <PitWallLogo className="w-9 h-9 rounded-xl shadow-glow-gold/25 border-amber-500/40" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center shadow-sm">
                <Star className="w-2.5 h-2.5 text-slate-950 fill-slate-950" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-black text-slate-950 dark:text-white tracking-wide">
                  PitWall PRO
                </h3>
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                    isUnlocked
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30'
                  }`}
                >
                  {isUnlocked ? 'ACTIVE' : 'PREVIEW'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Formula 1 Race Engineering Suite
              </p>
            </div>
          </div>
          <button
            aria-label="Close modal"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-1 mt-3 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              triggerHaptic('selection');
              setActiveTab('radar');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'radar'
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-cyan-600 dark:text-racing-cyan" />
            <span>Pit Radar</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('selection');
              setActiveTab('catch');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'catch'
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
            <span>Catch Calc</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic('selection');
              setActiveTab('settings');
            }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-purple-500" />
            <span>Telemetry+</span>
          </button>
        </div>

        {/* Tab 1: Live Undercut & Pit-Exit Radar */}
        {activeTab === 'radar' && (
          <div className="flex flex-col gap-3 py-3 animate-fadeIn">
            {/* Driver and Pit Delta Loss Controls */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-cyan-500" /> Driver to Pit
                </span>
                <select
                  value={radarDriver}
                  onChange={(e) => {
                    triggerHaptic('selection');
                    setRadarDriver(e.target.value);
                  }}
                  className="bg-white dark:bg-slate-850 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold font-mono text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                >
                  {ALL_F1_DRIVERS.map((d) => (
                    <option key={d.code} value={d.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      [{d.number}] {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pit Lane Loss Time Slider */}
              <div className="flex flex-col gap-1 pt-1 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Pit-Lane Loss Time
                  </span>
                  <span className="font-mono font-bold text-cyan-600 dark:text-racing-cyan">
                    {pitLossSec.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min="16.0"
                  max="30.0"
                  step="0.5"
                  value={pitLossSec}
                  onChange={(e) => {
                    triggerHaptic('light');
                    setPitLossSec(parseFloat(e.target.value));
                  }}
                  className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>16.0s (Fast lane)</span>
                  <span>21.5s (Monaco avg)</span>
                  <span>30.0s (Long lane)</span>
                </div>
              </div>
            </div>

            {/* Projected Position & Traffic Radar Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-cyan-500/30 flex flex-col gap-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                    Re-emergence Position
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xl font-black text-slate-900 dark:text-white">
                      P{radarResult.currentPosition}
                    </span>
                    <ArrowRight className="w-4 h-4 text-cyan-500" />
                    <span className="text-2xl font-black text-cyan-600 dark:text-racing-cyan font-mono">
                      P{radarResult.projectedPosition}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        radarResult.positionDelta >= 0
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-red-500/20 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {radarResult.positionDelta >= 0 ? 'HELD' : `${radarResult.positionDelta} POS`}
                    </span>
                  </div>
                </div>

                {/* Clean Air Indicator Pill */}
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                    Traffic Density
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold mt-1 ${
                      radarResult.trafficStatus === 'clean'
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                        : radarResult.trafficStatus === 'moderate'
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                        : 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/40'
                    }`}
                  >
                    <span>
                      {radarResult.trafficStatus === 'clean'
                        ? '🟢 Clean Air'
                        : radarResult.trafficStatus === 'moderate'
                        ? '🟡 Moderate'
                        : '🔴 In Dirty Air'}
                    </span>
                  </span>
                </div>
              </div>

              {/* Car Ahead & Behind Traffic Grid */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                    Car Ahead (Projected)
                  </span>
                  {radarResult.carAhead ? (
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-bold text-slate-900 dark:text-white font-mono">
                        [{radarResult.carAhead.number}] {radarResult.carAhead.code}
                      </span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        +{radarResult.carAhead.gapSec}s
                      </span>
                    </div>
                  ) : (
                    <span className="text-emerald-500 font-bold mt-1 block">Leader (P1)</span>
                  )}
                </div>

                <div className="p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                    Car Behind (Projected)
                  </span>
                  {radarResult.carBehind ? (
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-bold text-slate-900 dark:text-white font-mono">
                        [{radarResult.carBehind.number}] {radarResult.carBehind.code}
                      </span>
                      <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
                        -{radarResult.carBehind.gapSec}s
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-400 font-bold mt-1 block">Clear track behind</span>
                  )}
                </div>
              </div>

              {/* Recommendation message */}
              <p className="text-[11px] text-slate-600 dark:text-slate-300 italic bg-cyan-50/50 dark:bg-cyan-950/20 p-2 rounded-xl border border-cyan-500/20">
                💡 {radarResult.recommendation}
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Multi-Lap Stint & Tire Degradation Analyzer */}
        {activeTab === 'catch' && (
          <div className="flex flex-col gap-3 py-3 animate-fadeIn">
            {/* Target vs Chaser Selector */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Leading Car (Target)
                  </span>
                  <select
                    value={targetDriver}
                    onChange={(e) => {
                      triggerHaptic('selection');
                      setTargetDriver(e.target.value);
                    }}
                    className="w-full mt-1 bg-white dark:bg-slate-850 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold font-mono text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    {ALL_F1_DRIVERS.map((d) => (
                      <option key={d.code} value={d.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        [{d.number}] {d.code}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Trailing Car (Chaser)
                  </span>
                  <select
                    value={chaserDriver}
                    onChange={(e) => {
                      triggerHaptic('selection');
                      setChaserDriver(e.target.value);
                    }}
                    className="w-full mt-1 bg-white dark:bg-slate-850 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold font-mono text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                  >
                    {ALL_F1_DRIVERS.map((d) => (
                      <option key={d.code} value={d.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        [{d.number}] {d.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Current Gap Slider */}
              <div className="flex flex-col gap-1 pt-1 border-t border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    Current Interval Gap
                  </span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                    +{currentGap.toFixed(1)}s
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="12.0"
                  step="0.1"
                  value={currentGap}
                  onChange={(e) => {
                    triggerHaptic('light');
                    setCurrentGap(parseFloat(e.target.value));
                  }}
                  className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Catch Projection Card */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-amber-500/30 flex flex-col gap-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                    Predicted Catch Lap
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                      Lap {catchResult.predictedCatchLap}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
                      (in {catchResult.lapsToCatch} laps)
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 block">
                    DRS Window Lap
                  </span>
                  <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    Lap {catchResult.drsWindowLap}
                  </span>
                </div>
              </div>

              {/* Fuel-burn & Pace Delta Metric */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Gauge className="w-3 h-3 text-cyan-500" /> Net Pace Advantage
                  </span>
                  <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                    +{catchResult.fuelCorrectedAdvantageSec}s / lap
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Fuel className="w-3 h-3 text-amber-500" /> Fuel Burn Gain
                  </span>
                  <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-200 mt-0.5 block">
                    -0.055s / lap
                  </span>
                </div>
              </div>

              <div
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                  catchResult.willCatchBeforeEnd
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                }`}
              >
                <span>
                  {catchResult.willCatchBeforeEnd
                    ? `Overtake window active before Lap 78!`
                    : `Runs out of laps before catching ${targetDriver}.`}
                </span>
                <span className="font-mono text-[10px]">
                  {catchResult.lapsRemaining} laps left
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Pro Telemetry & Export Settings */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-3 py-3 animate-fadeIn">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex flex-col gap-3">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Telemetry+ Overlay Toggles
              </span>

              {/* Toggle 1: RPM & Shift Points */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Engine RPM & Shift Lights
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Display LED shift clusters on telemetry traces
                  </span>
                </div>
                <button
                  onClick={() => handleUpdateSetting('showRpmShiftPoints')}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                    settings.showRpmShiftPoints ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      settings.showRpmShiftPoints ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2: DRS Zone Overlays */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    DRS Zone Track Overlays
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Highlight DRS activation zones on canvas
                  </span>
                </div>
                <button
                  onClick={() => handleUpdateSetting('showDrsZones')}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                    settings.showDrsZones ? 'bg-cyan-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      settings.showDrsZones ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 3: Watermark-Free Export */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Watermark-Free Proof Cards
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Export high-res story cards with PRO gold badge
                  </span>
                </div>
                <button
                  onClick={() => handleUpdateSetting('watermarkFreeExport')}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                    settings.watermarkFreeExport ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      settings.watermarkFreeExport ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* VIP Early Access Form */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/5 dark:from-slate-900 dark:to-slate-950 border border-amber-500/30 flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BellRing className="w-3.5 h-3.5 text-amber-500" /> VIP Early Access Launch List
              </span>
              {submitted ? (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                  <Check className="w-4 h-4" />
                  <span>You're on the VIP Launch List!</span>
                </div>
              ) : (
                <form onSubmit={handleNotifyMe} className="flex gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter email for PRO launch alerts"
                    className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-glow-gold hover:brightness-110 active:scale-95 transition"
                  >
                    Notify Me
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Dev Mode Toggle: Preview Unlocked PRO State */}
        <div className="mt-2 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
              Dev Mode: Preview Unlocked PRO
            </span>
            <span className="text-[9px] text-slate-500 dark:text-slate-400">
              Locally toggle full PRO feature unlocking
            </span>
          </div>
          <button
            onClick={handleToggleUnlocked}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
              isUnlocked
                ? 'bg-emerald-500 text-slate-950 shadow-sm hover:brightness-110'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {isUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? 'Unlocked' : 'Locked'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
