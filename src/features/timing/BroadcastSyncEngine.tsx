import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SlidersHorizontal,
  Clock,
  RotateCcw,
  Plus,
  Minus,
  Radio,
  Zap,
  Activity,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { DriverTimingEntry, TimingPacket, TyreCompound, SectorStatus } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

const STORAGE_KEY = 'pitwall_broadcast_delay_sec';
const MAX_DELAY_SEC = 60;
const MIN_DELAY_SEC = 0;
const DEFAULT_DELAY_SEC = 20;

interface BroadcastSyncEngineProps {
  onSelectDriverForGhost?: (driverCode: string) => void;
  activeGhostDriver?: string;
}

// Generates simulated timing packets reflecting a dynamic race timeline over 75+ seconds
function generateRacePacket(timestamp: number, secondOffsetFromLive: number): TimingPacket {
  const isEarlyRace = secondOffsetFromLive < -35;
  const piaGap = (0.64 + Math.abs(secondOffsetFromLive) * 0.038).toFixed(3);
  const verSpeed = Number((296.2 + Math.sin(timestamp / 2000) * 3).toFixed(1));
  const lecSpeed = Number((291.4 + Math.cos(timestamp / 2000) * 2.5).toFixed(1));

  // Overtake simulation: at -40s Russell was P4, Norris P5. Around -30s Norris overtook Russell!
  const norrisAhead = !isEarlyRace;

  const entries: DriverTimingEntry[] = [
    {
      position: 1,
      driver_number: 16,
      name_acronym: 'LEC',
      full_name: 'Charles Leclerc',
      team_name: 'Ferrari',
      team_color: '#E8002D',
      gap_to_leader: 'LEADER',
      interval: '-',
      last_lap_time: '1:14.452',
      best_lap_time: '1:14.165',
      sector_1: { time: '19.421', status: isEarlyRace ? 'normal' : 'personal_best' },
      sector_2: { time: '34.810', status: 'fastest' },
      sector_3: { time: '20.221', status: 'personal_best' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: secondOffsetFromLive < -50 ? 31 : 32,
      pit_stops: 1,
      in_pit: false,
      speed_trap_kmh: lecSpeed,
      drs_available: false,
    },
    {
      position: 2,
      driver_number: 81,
      name_acronym: 'PIA',
      full_name: 'Oscar Piastri',
      team_name: 'McLaren',
      team_color: '#FF8000',
      gap_to_leader: `+${piaGap}`,
      interval: `+${piaGap}`,
      last_lap_time: '1:14.610',
      best_lap_time: '1:14.301',
      sector_1: { time: '19.380', status: 'fastest' },
      sector_2: { time: '34.990', status: isEarlyRace ? 'personal_best' : 'normal' },
      sector_3: { time: '20.240', status: 'personal_best' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: secondOffsetFromLive < -50 ? 31 : 32,
      pit_stops: 1,
      in_pit: false,
      speed_trap_kmh: 293.1,
      drs_available: secondOffsetFromLive > -15, // DRS opens within 1s
    },
    {
      position: 3,
      driver_number: 55,
      name_acronym: 'SAI',
      full_name: 'Carlos Sainz',
      team_name: 'Ferrari',
      team_color: '#E8002D',
      gap_to_leader: `+${(3.14 + Math.abs(secondOffsetFromLive) * 0.02).toFixed(3)}`,
      interval: '+1.856',
      last_lap_time: '1:14.880',
      best_lap_time: '1:14.490',
      sector_1: { time: '19.510', status: 'normal' },
      sector_2: { time: '35.080', status: 'normal' },
      sector_3: { time: '20.290', status: 'normal' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: 33,
      pit_stops: 1,
      in_pit: false,
      speed_trap_kmh: 290.8,
      drs_available: false,
    },
    {
      position: norrisAhead ? 4 : 5,
      driver_number: 4,
      name_acronym: 'NOR',
      full_name: 'Lando Norris',
      team_name: 'McLaren',
      team_color: '#FF8000',
      gap_to_leader: norrisAhead ? '+4.020' : '+10.890',
      interval: norrisAhead ? '+0.880' : '+0.540',
      last_lap_time: '1:14.390',
      best_lap_time: '1:14.120',
      sector_1: { time: '19.390', status: 'personal_best' },
      sector_2: { time: '34.820', status: 'personal_best' },
      sector_3: { time: '20.180', status: 'fastest' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: 32,
      pit_stops: 1,
      in_pit: false,
      speed_trap_kmh: 294.0,
      drs_available: true,
    },
    {
      position: norrisAhead ? 5 : 4,
      driver_number: 63,
      name_acronym: 'RUS',
      full_name: 'George Russell',
      team_name: 'Mercedes',
      team_color: '#27F4D2',
      gap_to_leader: norrisAhead ? '+12.450' : '+9.850',
      interval: norrisAhead ? '+8.430' : '+6.710',
      last_lap_time: '1:15.110',
      best_lap_time: '1:14.820',
      sector_1: { time: '19.620', status: 'normal' },
      sector_2: { time: '35.210', status: 'normal' },
      sector_3: { time: '20.280', status: 'normal' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'MEDIUM',
      tyre_age_laps: 58,
      pit_stops: 0,
      in_pit: false,
      speed_trap_kmh: 289.5,
      drs_available: false,
    },
    {
      position: 6,
      driver_number: 1,
      name_acronym: 'VER',
      full_name: 'Max Verstappen',
      team_name: 'Red Bull Racing',
      team_color: '#3671C6',
      gap_to_leader: `+${(13.12 - (secondOffsetFromLive > -20 ? 0.4 : 0)).toFixed(3)}`,
      interval: '+0.670',
      last_lap_time: '1:14.050',
      best_lap_time: '1:13.980',
      sector_1: { time: '19.310', status: 'personal_best' },
      sector_2: { time: '34.610', status: 'fastest' },
      sector_3: { time: '20.130', status: 'personal_best' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: 6,
      pit_stops: 2,
      in_pit: false,
      speed_trap_kmh: verSpeed,
      drs_available: true,
    },
    {
      position: 7,
      driver_number: 44,
      name_acronym: 'HAM',
      full_name: 'Lewis Hamilton',
      team_name: 'Mercedes',
      team_color: '#27F4D2',
      gap_to_leader: '+22.890',
      interval: '+9.770',
      last_lap_time: '1:14.165',
      best_lap_time: '1:14.165',
      sector_1: { time: '19.340', status: 'personal_best' },
      sector_2: { time: '34.720', status: 'personal_best' },
      sector_3: { time: '20.105', status: 'fastest' },
      current_lap: secondOffsetFromLive < -50 ? 57 : 58,
      tyre_compound: 'HARD',
      tyre_age_laps: 7,
      pit_stops: 2,
      in_pit: false,
      speed_trap_kmh: 295.1,
      drs_available: false,
    },
    {
      position: 8,
      driver_number: 22,
      name_acronym: 'TSU',
      full_name: 'Yuki Tsunoda',
      team_name: 'RB',
      team_color: '#6692FF',
      gap_to_leader: '+1 LAP',
      interval: '+1 LAP',
      last_lap_time: '1:16.200',
      best_lap_time: '1:15.420',
      sector_1: { time: '19.880', status: 'normal' },
      sector_2: { time: '35.800', status: 'normal' },
      sector_3: { time: '20.520', status: 'normal' },
      current_lap: 57,
      tyre_compound: 'MEDIUM',
      tyre_age_laps: 57,
      pit_stops: 0,
      in_pit: false,
      speed_trap_kmh: 288.0,
      drs_available: false,
    },
    {
      position: 9,
      driver_number: 23,
      name_acronym: 'ALB',
      full_name: 'Alexander Albon',
      team_name: 'Williams',
      team_color: '#64C4FF',
      gap_to_leader: '+1 LAP',
      interval: '+2.410',
      last_lap_time: '1:16.440',
      best_lap_time: '1:15.550',
      sector_1: { time: '19.920', status: 'normal' },
      sector_2: { time: '35.910', status: 'normal' },
      sector_3: { time: '20.610', status: 'normal' },
      current_lap: 57,
      tyre_compound: 'MEDIUM',
      tyre_age_laps: 57,
      pit_stops: 0,
      in_pit: false,
      speed_trap_kmh: 289.0,
      drs_available: false,
    },
    {
      position: 10,
      driver_number: 10,
      name_acronym: 'GAS',
      full_name: 'Pierre Gasly',
      team_name: 'Alpine',
      team_color: '#0093CC',
      gap_to_leader: '+1 LAP',
      interval: '+1.930',
      last_lap_time: '1:16.890',
      best_lap_time: '1:15.820',
      sector_1: { time: '20.010', status: 'normal' },
      sector_2: { time: '36.100', status: 'normal' },
      sector_3: { time: '20.780', status: 'normal' },
      current_lap: 57,
      tyre_compound: 'MEDIUM',
      tyre_age_laps: 57,
      pit_stops: 0,
      in_pit: false,
      speed_trap_kmh: 287.4,
      drs_available: false,
    },
  ];

  return {
    packet_id: Math.floor(timestamp / 1000),
    timestamp,
    race_time_sec: 3420 + secondOffsetFromLive,
    entries: entries.sort((a, b) => a.position - b.position),
  };
}

export const BroadcastSyncEngine: React.FC<BroadcastSyncEngineProps> = ({
  onSelectDriverForGhost,
  activeGhostDriver = 'LEC',
}) => {
  // 1. Interactive slider ranging from 0 to 60s, step: 1s, default: 20s stored in localStorage
  const [delaySeconds, setDelaySeconds] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const val = Number(saved);
        if (!isNaN(val) && val >= MIN_DELAY_SEC && val <= MAX_DELAY_SEC) {
          return val;
        }
      }
    } catch {
      // Ignore localStorage errors
    }
    return DEFAULT_DELAY_SEC;
  });

  const [isCalibratorOpen, setIsCalibratorOpen] = useState<boolean>(true);
  const [displayedPacket, setDisplayedPacket] = useState<TimingPacket | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedDriver, setSelectedDriver] = useState<DriverTimingEntry | null>(null);

  // FIFO sliding-window queue buffer reference
  const queueBufferRef = useRef<TimingPacket[]>([]);
  const baseLiveTimeRef = useRef<number>(Date.now());

  // Save delay setting to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(delaySeconds));
    } catch {
      // fallback
    }
  }, [delaySeconds]);

  // Handle slider adjustment with Light Haptic Feedback
  const handleSliderChange = (newVal: number) => {
    triggerHaptic('light');
    setDelaySeconds(Math.max(MIN_DELAY_SEC, Math.min(MAX_DELAY_SEC, newVal)));
  };

  // 2. FIFO Sliding-Window Buffer Implementation
  useEffect(() => {
    setIsLoading(true);
    const now = Date.now();
    baseLiveTimeRef.current = now;

    // Pre-populate 70 seconds of historical sliding-window packets (FIFO buffer)
    const initialBuffer: TimingPacket[] = [];
    for (let offsetSec = -70; offsetSec <= 0; offsetSec++) {
      const packetTime = now + offsetSec * 1000;
      initialBuffer.push(generateRacePacket(packetTime, offsetSec));
    }
    queueBufferRef.current = initialBuffer;

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);

    // Live telemetry packet generator (runs every 1000ms)
    const streamInterval = setInterval(() => {
      const currentLiveTime = Date.now();
      const liveOffsetSec = Math.floor((currentLiveTime - baseLiveTimeRef.current) / 1000);
      const newPacket = generateRacePacket(currentLiveTime, liveOffsetSec);

      // FIFO Push
      queueBufferRef.current.push(newPacket);

      // Prune oldest packets if window exceeds 130 seconds
      if (queueBufferRef.current.length > 130) {
        queueBufferRef.current.shift();
      }
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(streamInterval);
    };
  }, []);

  // Sliding-window release: release packet when elapsed time matches packet_time + delay_seconds
  const updateDisplayedPacket = useCallback(() => {
    if (queueBufferRef.current.length === 0) return;

    const now = Date.now();
    const targetTimestamp = now - delaySeconds * 1000;

    let matchedPacket = queueBufferRef.current[0];
    for (let i = queueBufferRef.current.length - 1; i >= 0; i--) {
      const p = queueBufferRef.current[i];
      if (p.timestamp <= targetTimestamp) {
        matchedPacket = p;
        break;
      }
    }

    setDisplayedPacket(matchedPacket);
  }, [delaySeconds]);

  useEffect(() => {
    updateDisplayedPacket();
    const playbackInterval = setInterval(updateDisplayedPacket, 500);
    return () => clearInterval(playbackInterval);
  }, [updateDisplayedPacket]);

  const getTyreBadge = (compound: TyreCompound) => {
    switch (compound) {
      case 'SOFT':
        return { label: 'S', bg: 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/50' };
      case 'MEDIUM':
        return { label: 'M', bg: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border-yellow-500/50' };
      case 'HARD':
        return {
          label: 'H',
          bg: 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-200/20 dark:text-white dark:border-white/60',
        };
      case 'INTERMEDIATE':
        return { label: 'I', bg: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50' };
      case 'WET':
        return { label: 'W', bg: 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/50' };
    }
  };

  const getSectorClass = (status: SectorStatus) => {
    switch (status) {
      case 'fastest':
        return 'bg-purple-600 text-white font-bold shadow-sm shadow-purple-500/50';
      case 'personal_best':
        return 'bg-emerald-500 text-black font-semibold';
      case 'pit':
        return 'bg-amber-600 text-white';
      default:
        return 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400';
    }
  };

  return (
    <div className="flex flex-col gap-3 pb-8 transition-colors duration-200">
      {/* 1. Client-Side TV Broadcast Delay Sync Slider */}
      <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-md rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col gap-2.5 transition-colors duration-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-center">
              <span className={`w-2.5 h-2.5 rounded-full ${delaySeconds === 0 ? 'bg-red-500 animate-ping' : 'bg-emerald-500'} absolute`}></span>
              <span className={`w-2.5 h-2.5 rounded-full ${delaySeconds === 0 ? 'bg-red-500' : 'bg-emerald-500'} relative`}></span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-slate-900 dark:text-white tracking-wider uppercase font-sans">
                  TV Stream Sync Slider
                </span>
                {delaySeconds === 0 ? (
                  <span className="text-[10px] font-mono font-bold text-red-600 dark:text-red-400 px-1.5 rounded bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-500/40">
                    LIVE EDGE
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-cyan-700 dark:text-racing-cyan px-1.5 rounded bg-cyan-100 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-500/40">
                    -{delaySeconds}s DELAY
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {delaySeconds === 0 ? 'Zero latency direct feed' : `Buffered ${delaySeconds}s to match TV stream`}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHaptic('light');
              setIsCalibratorOpen(!isCalibratorOpen);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white text-xs border border-slate-300 dark:border-slate-700/80 transition active:scale-95 shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-600 dark:text-racing-cyan" />
            <span className="text-[11px] font-medium">{isCalibratorOpen ? 'Hide' : 'Calibrate'}</span>
          </button>
        </div>

        {/* Interactive Calibration Slider Controls */}
        {isCalibratorOpen && (
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-col gap-2 animate-fadeIn">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                <Clock className="w-3.5 h-3.5 text-amber-500 dark:text-racing-gold" /> Broadcast Offset Window
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-sm font-extrabold text-cyan-700 dark:text-racing-cyan">
                  {delaySeconds}s
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">/ 60s max</span>
              </div>
            </div>

            {/* Range Slider 0 to 60s, step: 1s */}
            <div className="relative flex items-center py-1">
              <input
                type="range"
                min={MIN_DELAY_SEC}
                max={MAX_DELAY_SEC}
                step={1}
                value={delaySeconds}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="w-full accent-cyan-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer shadow-inner"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono px-0.5">
              <span>0s (Live)</span>
              <span>15s (F1 TV)</span>
              <span>30s (Sky Sports)</span>
              <span>60s</span>
            </div>

            {/* Quick Micro-Adjustment Buttons & Reset */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleSliderChange(delaySeconds - 5)}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-mono text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 active:scale-95 transition"
                  title="Step back 5 seconds"
                >
                  -5s
                </button>
                <button
                  onClick={() => handleSliderChange(delaySeconds - 1)}
                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 active:scale-95 transition"
                  title="Step back 1 second"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleSliderChange(delaySeconds + 1)}
                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 active:scale-95 transition"
                  title="Step forward 1 second"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleSliderChange(delaySeconds + 5)}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-mono text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 active:scale-95 transition"
                  title="Step forward 5 seconds"
                >
                  +5s
                </button>
              </div>

              <button
                onClick={() => handleSliderChange(0)}
                className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition active:scale-95 ${
                  delaySeconds === 0
                    ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-400 dark:border-red-500/40 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-300 dark:border-slate-700'
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Live</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Timing Tower Header */}
      <div className="flex items-center justify-between px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        <div className="w-12">Pos</div>
        <div className="flex-1">Driver</div>
        <div className="w-20 text-right">Interval</div>
        <div className="w-14 text-center">Sectors</div>
        <div className="w-10 text-center">Tyre</div>
        <div className="w-16 text-right">Duel</div>
      </div>

      {/* 3. Skeleton Loader or Rendered Timing Rows */}
      {isLoading || !displayedPacket ? (
        <TimingTowerSkeleton />
      ) : (
        <div className="flex flex-col gap-1.5 animate-fadeIn">
          {displayedPacket.entries.map((entry) => {
            const tyreBadge = getTyreBadge(entry.tyre_compound);
            const isSelected = selectedDriver?.driver_number === entry.driver_number;
            const isDuelSelected = activeGhostDriver === entry.name_acronym;

            return (
              <div
                key={entry.driver_number}
                onClick={() => {
                  triggerHaptic('selection');
                  setSelectedDriver(isSelected ? null : entry);
                }}
                className={`flex flex-col rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-racing-cyan shadow-sm dark:shadow-glow-cyan/30 bg-cyan-50/60 dark:bg-slate-850'
                    : 'bg-white dark:bg-slate-900/85 hover:bg-slate-100 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-800/80 shadow-sm'
                }`}
              >
                {/* Main Timing Tower Line */}
                <div className="flex items-center px-2.5 py-2">
                  {/* Position & Team Color bar */}
                  <div className="flex items-center gap-2 w-11">
                    <div className="w-1 h-5 rounded-full" style={{ backgroundColor: entry.team_color }}></div>
                    <span
                      className={`font-mono text-xs font-extrabold ${
                        entry.position === 1
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : entry.position === 2
                          ? 'text-slate-700 dark:text-slate-200'
                          : entry.position === 3
                          ? 'text-amber-600 dark:text-amber-500'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {entry.position}
                    </span>
                  </div>

                  {/* Driver Tag */}
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white tracking-wide">
                        {entry.name_acronym}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">#{entry.driver_number}</span>
                      {entry.drs_available && (
                        <span className="px-1 py-0.2 text-[8px] font-black rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                          DRS
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[110px]">{entry.team_name}</span>
                  </div>

                  {/* Interval / Gap */}
                  <div className="w-20 text-right pr-2">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {entry.position === 1 ? 'LEADER' : entry.interval}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{entry.last_lap_time}</div>
                  </div>

                  {/* Mini Sector Status Bars */}
                  <div className="w-14 flex items-center justify-center gap-1">
                    <span
                      className={`w-2 h-3.5 rounded-sm flex items-center justify-center text-[7px] ${getSectorClass(
                        entry.sector_1.status
                      )}`}
                    ></span>
                    <span
                      className={`w-2 h-3.5 rounded-sm flex items-center justify-center text-[7px] ${getSectorClass(
                        entry.sector_2.status
                      )}`}
                    ></span>
                    <span
                      className={`w-2 h-3.5 rounded-sm flex items-center justify-center text-[7px] ${getSectorClass(
                        entry.sector_3.status
                      )}`}
                    ></span>
                  </div>

                  {/* Tyre Compound Badge */}
                  <div className="w-10 flex flex-col items-center justify-center">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border ${tyreBadge.bg}`}
                    >
                      {tyreBadge.label}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">{entry.tyre_age_laps}L</span>
                  </div>

                  {/* Toggle button to compare in Ghost Mode */}
                  <div className="w-16 flex items-center justify-end pl-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic('medium');
                        if (onSelectDriverForGhost) {
                          onSelectDriverForGhost(entry.name_acronym);
                        }
                      }}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition-all active:scale-95 ${
                        isDuelSelected
                          ? 'bg-amber-500/20 text-amber-700 dark:text-racing-gold border-amber-500/60 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-racing-cyan border-slate-300 dark:border-slate-700'
                      }`}
                      title={`Toggle ${entry.name_acronym} into Ghost Battle`}
                    >
                      <Zap className="w-3 h-3 text-amber-500 dark:text-racing-gold" />
                      <span>Ghost</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Driver Details Sheet */}
                {isSelected && (
                  <div className="px-3 pb-3 pt-1 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 rounded-b-xl flex flex-col gap-2 animate-fadeIn text-xs">
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Best Lap</div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white text-xs mt-0.5">
                          {entry.best_lap_time}
                        </div>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Speed Trap</div>
                        <div className="font-mono font-bold text-cyan-700 dark:text-racing-cyan text-xs mt-0.5">
                          {entry.speed_trap_kmh} km/h
                        </div>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">Pit Stops</div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white text-xs mt-0.5">
                          {entry.pit_stops} Stop(s)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Radio className="w-3.5 h-3.5 text-racing-red animate-pulse" />
                        <span>Gap to Leader: {entry.gap_to_leader}</span>
                      </div>

                      {onSelectDriverForGhost && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerHaptic('medium');
                            onSelectDriverForGhost(entry.name_acronym);
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-racing-cyan hover:bg-cyan-500/25 border border-cyan-500/40 text-xs font-semibold transition active:scale-95"
                        >
                          <Activity className="w-3.5 h-3.5" />
                          <span>Compare in Ghost Battle</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Info */}
      <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          FIFO Buffer Window: 60s Depth
        </span>
        <span>Sim Race Time: {displayedPacket?.race_time_sec ?? 3420}s</span>
      </div>
    </div>
  );
};

// Skeleton loader component for loading or buffering states
export const TimingTowerSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-1.5 animate-pulse">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
        <div
          key={idx}
          className="flex items-center px-2.5 py-2.5 bg-white/80 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800/60 shadow-sm"
        >
          {/* Position skeleton */}
          <div className="flex items-center gap-2 w-11">
            <div className="w-1 h-5 rounded-full bg-slate-300 dark:bg-slate-800"></div>
            <div className="w-4 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
          </div>

          {/* Driver name skeleton */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="w-16 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div className="w-24 h-2 rounded bg-slate-100 dark:bg-slate-850"></div>
          </div>

          {/* Interval skeleton */}
          <div className="w-20 flex flex-col items-end gap-1 pr-2">
            <div className="w-12 h-3 rounded bg-slate-200 dark:bg-slate-800"></div>
            <div className="w-10 h-2 rounded bg-slate-100 dark:bg-slate-850"></div>
          </div>

          {/* Sectors skeleton */}
          <div className="w-14 flex items-center justify-center gap-1">
            <div className="w-2 h-3.5 rounded-sm bg-slate-200 dark:bg-slate-800"></div>
            <div className="w-2 h-3.5 rounded-sm bg-slate-200 dark:bg-slate-800"></div>
            <div className="w-2 h-3.5 rounded-sm bg-slate-200 dark:bg-slate-800"></div>
          </div>

          {/* Tyre skeleton */}
          <div className="w-10 flex flex-col items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800"></div>
            <div className="w-4 h-2 rounded bg-slate-100 dark:bg-slate-850"></div>
          </div>

          {/* Ghost button skeleton */}
          <div className="w-16 flex items-center justify-end pl-1">
            <div className="w-12 h-5 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
          </div>
        </div>
      ))}
    </div>
  );
};
