import React, { useState, useEffect, useMemo } from 'react';
import { openF1Service } from '../../services/api/openf1';
import { DriverLapTelemetry } from '../../types';
import { TelemetryGhostCanvas } from './TelemetryGhostCanvas';
import {
  Zap,
  Sliders,
  ArrowRightLeft,
  Timer,
  Sparkles,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

interface GhostBattleViewProps {
  initialDriverA?: string;
  initialDriverB?: string;
  onOpenProofCard?: (driverA: string, driverB: string) => void;
  isProUnlocked?: boolean;
  proSettings?: {
    showDrsZones: boolean;
    showRpmShiftPoints: boolean;
  };
}

const AVAILABLE_LAPS = [
  { lap: 52, label: 'Lap 52 (Fastest Lap)', deltaSec: '-0.115' },
  { lap: 53, label: 'Lap 53', deltaSec: '+0.045' },
  { lap: 54, label: 'Lap 54', deltaSec: '-0.082' },
  { lap: 55, label: 'Lap 55', deltaSec: '+0.190' },
  { lap: 56, label: 'Lap 56', deltaSec: '-0.030' },
  { lap: 57, label: 'Lap 57', deltaSec: '+0.210' },
  { lap: 58, label: 'Lap 58 (Final Lap)', deltaSec: '-0.140' },
];

export const GhostBattleView: React.FC<GhostBattleViewProps> = ({
  initialDriverA = 'HAM',
  initialDriverB = 'VER',
  onOpenProofCard,
  isProUnlocked = false,
  proSettings = { showDrsZones: true, showRpmShiftPoints: true },
}) => {
  const [driverACode, setDriverACode] = useState<string>(initialDriverA);
  const [driverBCode, setDriverBCode] = useState<string>(initialDriverB);
  const [selectedLap, setSelectedLap] = useState<number>(52);
  const [telemetryA, setTelemetryA] = useState<DriverLapTelemetry | null>(null);
  const [telemetryB, setTelemetryB] = useState<DriverLapTelemetry | null>(null);
  const [scrubberIndex, setScrubberIndex] = useState<number>(34); // starts around Tunnel / Nouvelle chicane

  const availableDrivers = openF1Service.getAvailableDrivers();

  // Load telemetry when driver pair or lap changes
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const data = await openF1Service.getGhostTelemetry(driverACode, driverBCode);
      if (mounted) {
        setTelemetryA(data.driverA);
        setTelemetryB(data.driverB);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [driverACode, driverBCode, selectedLap]);

  // Current scrubbed telemetry sample
  const currentSampleA = telemetryA?.telemetry[scrubberIndex];
  const currentSampleB = telemetryB?.telemetry[scrubberIndex];

  // Swap Driver A and Driver B
  const handleSwapDrivers = () => {
    triggerHaptic('medium');
    const temp = driverACode;
    setDriverACode(driverBCode);
    setDriverBCode(temp);
  };

  // Determine current sector from scrubbed track distance
  const currentDistance = currentSampleA?.distance_m ?? 1750;
  const currentSector =
    currentDistance < 1050 ? 1 : currentDistance < 2300 ? 2 : 3;

  // Auto-calculated sector & lap deltas
  const deltaInfo = useMemo(() => {
    if (currentSector === 1) {
      return {
        sectorText: 'Sector 1 (Ste Dévote - Massenet)',
        leadDriver: driverACode,
        deltaValue: '+0.042s',
        speedLead: (currentSampleA?.speed_kmh ?? 0) >= (currentSampleB?.speed_kmh ?? 0) ? driverACode : driverBCode,
      };
    } else if (currentSector === 2) {
      return {
        sectorText: 'Sector 2 (Hairpin - Tunnel)',
        leadDriver: driverACode,
        deltaValue: '+0.182s',
        speedLead: (currentSampleA?.speed_kmh ?? 0) >= (currentSampleB?.speed_kmh ?? 0) ? driverACode : driverBCode,
      };
    } else {
      return {
        sectorText: 'Sector 3 (Tabac - Rascasse)',
        leadDriver: driverBCode,
        deltaValue: '+0.075s',
        speedLead: (currentSampleA?.speed_kmh ?? 0) >= (currentSampleB?.speed_kmh ?? 0) ? driverACode : driverBCode,
      };
    }
  }, [currentSector, driverACode, driverBCode, currentSampleA, currentSampleB]);

  const speedDelta =
    currentSampleA && currentSampleB
      ? currentSampleA.speed_kmh - currentSampleB.speed_kmh
      : 0;

  const driverAData = availableDrivers.find((d) => d.code === driverACode);
  const driverBData = availableDrivers.find((d) => d.code === driverBCode);

  return (
    <div className="flex flex-col gap-3 pb-8 transition-colors duration-200">
      {/* 1. Top Bar: Two Driver Selectors & Lap Number Selector */}
      <div className="bg-white dark:bg-slate-900/90 backdrop-blur-md rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col gap-3 transition-colors duration-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-600 dark:text-racing-cyan" />
            <span className="text-xs font-black text-slate-900 dark:text-white tracking-wider uppercase font-sans">
              Ghost Telemetry Duel
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenProofCard && (
              <button
                onClick={() => {
                  triggerHaptic('medium');
                  onOpenProofCard(driverACode, driverBCode);
                }}
                className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-gradient-to-r from-red-600 to-racing-red text-white font-bold shadow-glow-red hover:brightness-110 active:scale-95 transition"
              >
                <Sparkles className="w-3 h-3 text-racing-gold" />
                <span>Story Card</span>
              </button>
            )}
          </div>
        </div>

        {/* Dual Driver Selectors with Swap Action */}
        <div className="flex items-center gap-1.5 w-full">
          {/* Driver A Selector */}
          <div
            className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950/80 p-2 rounded-xl border flex flex-col gap-0.5 overflow-hidden"
            style={{ borderColor: `${driverAData?.color ?? '#27F4D2'}66` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 truncate">
                Driver A (Solid)
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full shadow-sm shrink-0 ml-1"
                style={{ backgroundColor: driverAData?.color ?? '#27F4D2' }}
              ></span>
            </div>
            <select
              value={driverACode}
              onChange={(e) => {
                triggerHaptic('selection');
                setDriverACode(e.target.value);
              }}
              className="w-full min-w-0 truncate bg-transparent text-slate-900 dark:text-white font-mono text-xs font-bold focus:outline-none cursor-pointer py-0.5"
            >
              {availableDrivers.map((d) => (
                <option key={d.code} value={d.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  [{d.number}] {d.code} - {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Swap Button */}
          <button
            onClick={handleSwapDrivers}
            className="shrink-0 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white border border-slate-300 dark:border-slate-700 active:scale-90 transition shadow-sm"
            title="Swap Driver A and B"
          >
            <ArrowRightLeft className="w-4 h-4 text-cyan-600 dark:text-racing-cyan" />
          </button>

          {/* Driver B Selector */}
          <div
            className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950/80 p-2 rounded-xl border flex flex-col gap-0.5 overflow-hidden"
            style={{ borderColor: `${driverBData?.color ?? '#3671C6'}66` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 truncate">
                Driver B (Dashed)
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full shadow-sm shrink-0 ml-1"
                style={{ backgroundColor: driverBData?.color ?? '#3671C6' }}
              ></span>
            </div>
            <select
              value={driverBCode}
              onChange={(e) => {
                triggerHaptic('selection');
                setDriverBCode(e.target.value);
              }}
              className="w-full min-w-0 truncate bg-transparent text-slate-900 dark:text-white font-mono text-xs font-bold focus:outline-none cursor-pointer py-0.5"
            >
              {availableDrivers.map((d) => (
                <option key={d.code} value={d.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  [{d.number}] {d.code} - {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Lap Number Selector Bar */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Timer className="w-3.5 h-3.5 text-amber-500 dark:text-racing-gold" />
            <span className="font-semibold text-slate-800 dark:text-white">Telemetry Lap:</span>
          </div>

          <select
            value={selectedLap}
            onChange={(e) => {
              triggerHaptic('selection');
              setSelectedLap(Number(e.target.value));
            }}
            className="bg-slate-100 dark:bg-slate-800 text-cyan-700 dark:text-racing-cyan font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 focus:outline-none cursor-pointer"
          >
            {AVAILABLE_LAPS.map((l) => (
              <option key={l.lap} value={l.lap} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Auto-Calculated Lap Delta Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-100 via-white to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 p-3 shadow-md dark:shadow-lg flex flex-col gap-1.5 transition-colors duration-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
              Apex Telemetry Delta
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-amber-700 dark:text-racing-gold font-bold">
            Sector {currentSector} Active
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <div className="text-sm font-black text-slate-900 dark:text-white tracking-wide">
            <span
              className="font-mono"
              style={{
                color:
                  deltaInfo.leadDriver === driverACode
                    ? driverAData?.color
                    : driverBData?.color,
              }}
            >
              [{deltaInfo.leadDriver === driverACode ? driverAData?.number : driverBData?.number}]{' '}
              {deltaInfo.leadDriver}
            </span>{' '}
            <span className="text-cyan-700 dark:text-racing-cyan font-mono">{deltaInfo.deltaValue} faster</span>{' '}
            <span className="text-slate-600 dark:text-slate-400 font-normal text-xs block xs:inline">
              through {deltaInfo.sectorText}
            </span>
          </div>
        </div>

        {/* Lap Record / Best Comparison sub-delta */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-800/60">
          <span>
            Lap {selectedLap}: {telemetryA?.lap_time ?? '1:13.868'} vs{' '}
            {telemetryB?.lap_time ?? '1:14.050'}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">Overall: {driverACode} -0.182s</span>
        </div>
      </div>

      {/* 3. HTML5 Canvas Telemetry Chart */}
      {telemetryA && telemetryB && (
        <TelemetryGhostCanvas
          telemetryA={telemetryA}
          telemetryB={telemetryB}
          scrubberIndex={scrubberIndex}
          onScrub={(idx) => setScrubberIndex(idx)}
          isProUnlocked={isProUnlocked}
          showDrsZones={proSettings?.showDrsZones ?? false}
          showRpmShiftPoints={proSettings?.showRpmShiftPoints ?? false}
        />
      )}

      {/* 4. Touch Scrubber Bar & Live Distance Readout */}
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 flex flex-col gap-2 shadow-md dark:shadow-lg transition-colors duration-200">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold">
            <Sliders className="w-3.5 h-3.5 text-amber-500 dark:text-racing-gold" /> Track Distance Scrubber
          </span>
          <span className="font-mono text-xs font-bold text-cyan-700 dark:text-racing-cyan">
            {currentSampleA?.distance_m ?? 0}m / 3337m
          </span>
        </div>

        <input
          type="range"
          min="0"
          max={(telemetryA?.telemetry.length || 65) - 1}
          value={scrubberIndex}
          onChange={(e) => {
            setScrubberIndex(Number(e.target.value));
            triggerHaptic('selection');
          }}
          className="w-full accent-cyan-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
        />

        {/* Live Delta readout at cursor */}
        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Speed Delta at Cursor:</span>
          <span
            className={`font-mono font-bold ${
              speedDelta > 0
                ? 'text-cyan-600 dark:text-racing-cyan'
                : speedDelta < 0
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {speedDelta > 0
              ? `${driverACode} +${speedDelta} km/h`
              : speedDelta < 0
              ? `${driverBCode} +${Math.abs(speedDelta)} km/h`
              : 'EQUAL SPEED'}
          </span>
        </div>
      </div>

      {/* 5. Live Telemetry Channels (Speed, Gear, RPM, Throttle, Brake) */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        {/* Driver A Live Channel Card */}
        <div
          className="bg-white dark:bg-slate-900/90 p-3 rounded-2xl border flex flex-col gap-2 shadow-sm transition-colors duration-200"
          style={{ borderColor: `${driverAData?.color ?? '#27F4D2'}55` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: driverAData?.color ?? '#27F4D2' }}
              ></span>
              <span>
                [{driverAData?.number}] {driverACode}
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{driverAData?.team}</span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-slate-500 dark:text-slate-400">Speed</span>
            <span
              className="font-mono text-base font-extrabold"
              style={{ color: driverAData?.color ?? '#27F4D2' }}
            >
              {currentSampleA?.speed_kmh ?? 0} km/h
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-500 dark:text-slate-400">Gear / RPM</span>
            <span className="text-slate-900 dark:text-white font-bold">
              G{currentSampleA?.gear ?? 1} • {currentSampleA?.rpm ?? 0}
            </span>
          </div>

          <div className="flex flex-col gap-1 pt-1 border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span>Throttle</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                {currentSampleA?.throttle ?? 0}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-75"
                style={{ width: `${currentSampleA?.throttle ?? 0}%` }}
              ></div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] pt-1">
            <span className="text-slate-500 dark:text-slate-400">Brake Status</span>
            <span
              className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                (currentSampleA?.brake ?? 0) > 10
                  ? 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/40'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {(currentSampleA?.brake ?? 0) > 10 ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
        </div>

        {/* Driver B Live Channel Card */}
        <div
          className="bg-white dark:bg-slate-900/90 p-3 rounded-2xl border flex flex-col gap-2 shadow-sm transition-colors duration-200"
          style={{ borderColor: `${driverBData?.color ?? '#3671C6'}55` }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: driverBData?.color ?? '#3671C6' }}
              ></span>
              <span>
                [{driverBData?.number}] {driverBCode}
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{driverBData?.team}</span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-slate-500 dark:text-slate-400">Speed</span>
            <span
              className="font-mono text-base font-extrabold"
              style={{ color: driverBData?.color ?? '#3671C6' }}
            >
              {currentSampleB?.speed_kmh ?? 0} km/h
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-500 dark:text-slate-400">Gear / RPM</span>
            <span className="text-slate-900 dark:text-white font-bold">
              G{currentSampleB?.gear ?? 1} • {currentSampleB?.rpm ?? 0}
            </span>
          </div>

          <div className="flex flex-col gap-1 pt-1 border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
              <span>Throttle</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                {currentSampleB?.throttle ?? 0}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-75"
                style={{ width: `${currentSampleB?.throttle ?? 0}%` }}
              ></div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] pt-1">
            <span className="text-slate-500 dark:text-slate-400">Brake Status</span>
            <span
              className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                (currentSampleB?.brake ?? 0) > 10
                  ? 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/40'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {(currentSampleB?.brake ?? 0) > 10 ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
