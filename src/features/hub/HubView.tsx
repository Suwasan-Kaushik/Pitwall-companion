import React, { useState } from 'react';
import { F1GrandPrix, SessionType } from '../../types';
import { MOCK_GRANDS_PRIX } from '../../services/api/mockData';
import { Calendar, MapPin, Trophy, Flag, Play, CheckCircle2, CloudSun, Gauge, ChevronRight, Crown } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { ThemeToggle } from '../../components/ThemeToggle';

interface HubViewProps {
  onSelectSessionReplay: (grandPrix: F1GrandPrix, sessionType: SessionType) => void;
  onOpenPredictor?: (grandPrix: F1GrandPrix) => void;
}

export const HubView: React.FC<HubViewProps> = ({ onSelectSessionReplay, onOpenPredictor }) => {
  const [selectedGpId, setSelectedGpId] = useState<string>('monaco-2024');
  const [selectedSessionType, setSelectedSessionType] = useState<SessionType>('Race');

  const selectedGp = MOCK_GRANDS_PRIX.find((gp) => gp.id === selectedGpId) || MOCK_GRANDS_PRIX[0];

  return (
    <div className="flex flex-col gap-4 pb-8 transition-colors duration-200">
      {/* Featured Grand Prix Hero Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl p-4 transition-colors duration-200">
        {/* Glow Accent */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-40 h-40 bg-racing-cyan/15 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 font-bold text-cyan-700 dark:text-racing-cyan uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" /> Round {selectedGp.round} // 2024 Season
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-500/30 text-[10px]">
            Replay Telemetry Ready
          </span>
        </div>

        <h2 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight">{selectedGp.name}</h2>

        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300 mt-1">
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-racing-red" />
            {selectedGp.circuit}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-racing-gold" />
            {selectedGp.date}
          </span>
        </div>

        {/* Quick Circuit Specs */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 text-center">
          <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200 dark:border-slate-800/50 shadow-sm">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Track Length</div>
            <div className="text-xs font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {selectedGp.trackLengthKm} km
            </div>
          </div>
          <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200 dark:border-slate-800/50 shadow-sm">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Race Distance</div>
            <div className="text-xs font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {selectedGp.totalLaps} Laps
            </div>
          </div>
          <div className="bg-white/80 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200 dark:border-slate-800/50 shadow-sm">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Lap Record</div>
            <div className="text-[11px] font-mono font-bold text-cyan-700 dark:text-racing-cyan mt-0.5">
              {selectedGp.lapRecord.time}
            </div>
          </div>
        </div>

        {/* Weather & Conditions */}
        <div className="flex items-center justify-between mt-3 px-3 py-2 bg-slate-100/90 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-800/40 text-xs">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <CloudSun className="w-3.5 h-3.5 text-yellow-500 dark:text-yellow-400" /> Track: 32°C | Air: 24°C | Dry
          </span>
          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
            <Gauge className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> DRS Zones: 1
          </span>
        </div>

        {/* Session Selector Pills */}
        <div className="mt-4">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Select Session Replay
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(['Practice 1', 'Practice 2', 'Practice 3', 'Qualifying', 'Race'] as SessionType[]).map((session) => {
              const isActive = selectedSessionType === session;
              return (
                <button
                  key={session}
                  onClick={() => {
                    triggerHaptic('selection');
                    setSelectedSessionType(session);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-gradient-to-r from-red-600 to-racing-red text-white shadow-glow-red scale-102'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isActive && <CheckCircle2 className="w-3 h-3 text-white" />}
                  {session}
                </button>
              );
            })}
          </div>
        </div>

        {/* Launch Replay Button */}
        <button
          onClick={() => {
            triggerHaptic('heavy');
            onSelectSessionReplay(selectedGp, selectedSessionType);
          }}
          className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow-cyan hover:brightness-105 active:scale-98 transition"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          <span>Launch {selectedSessionType} PitWall Feed</span>
        </button>
      </div>

      {/* Interactive Podium Predictor Entry Card */}
      <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/5 dark:from-amber-950/40 dark:via-yellow-950/20 dark:to-slate-900 border border-amber-500/30 dark:border-amber-500/20 shadow-md flex items-center justify-between transition-all">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 shadow-glow-gold flex-shrink-0">
            <Crown className="w-5 h-5 fill-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-black text-slate-950 dark:text-white">Podium Predictor</h3>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                125 PTS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lock in P1, P2 & P3 for {selectedGp.name} before the lights go out!
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            triggerHaptic('medium');
            onOpenPredictor?.(selectedGp);
          }}
          className="ml-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-glow-gold hover:brightness-110 active:scale-95 transition flex items-center gap-1 whitespace-nowrap flex-shrink-0"
        >
          <span>Predict</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* GUI Theme Switcher Option (Dark & Bright Mode Card) */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md transition-colors duration-200">
        <div>
          <span className="text-xs font-bold text-slate-900 dark:text-white block">GUI Appearance</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Switch between Dark & Bright racing theme
          </span>
        </div>
        <ThemeToggle variant="segmented" />
      </div>

      {/* Calendar List */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-900 dark:text-white tracking-wider uppercase flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-cyan-600 dark:text-racing-cyan" /> 2024 Championship Calendar
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{MOCK_GRANDS_PRIX.length} Track telemetry feeds</span>
        </div>

        <div className="flex flex-col gap-2">
          {MOCK_GRANDS_PRIX.map((gp) => {
            const isSelected = gp.id === selectedGpId;
            return (
              <div
                key={gp.id}
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedGpId(gp.id);
                }}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-cyan-50/70 dark:bg-slate-850 border-racing-cyan shadow-sm dark:shadow-glow-cyan/20'
                    : 'bg-white dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-800/80 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">RND</span>
                    <span className="text-xs font-bold text-cyan-600 dark:text-racing-cyan font-mono">{gp.round}</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{gp.name}</h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{gp.circuit}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 block">{gp.date}</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Available</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
