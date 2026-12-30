import React, { useState } from 'react';
import {
  Trophy,
  Crown,
  Dices,
  Lock,
  Unlock,
  Share2,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Search,
  X,
  Clock,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { ALL_F1_DRIVERS } from '../../services/api/openf1';
import { usePredictorStore } from './usePredictorStore';
import { PredictionCardModal } from './PredictionCardModal';
import { F1GrandPrix } from '../../types';
import { MOCK_GRANDS_PRIX } from '../../services/api/mockData';

interface PodiumPredictorViewProps {
  onBackToHub?: () => void;
  grandPrix?: F1GrandPrix;
}

export const PodiumPredictorView: React.FC<PodiumPredictorViewProps> = ({
  onBackToHub,
  grandPrix = MOCK_GRANDS_PRIX[0],
}) => {
  const raceSession =
    grandPrix.sessions.find((s) => s.session_type === 'Race') ||
    grandPrix.sessions[0];

  const actualPodiumForGp: [string, string, string] = ['LEC', 'PIA', 'SAI']; // Actual podium for Monaco

  const {
    prediction,
    isLocked,
    timeLeft,
    hasAllPicks,
    scoreBreakdown,
    simulatedFinish,
    setSimulatedFinish,
    setPick,
    clearPick,
    randomizePicks,
    lockInPicks,
    unlockPicks,
    resetPicks,
  } = usePredictorStore(
    Number(grandPrix.id.replace(/\D/g, '') || 9515),
    raceSession.session_key,
    raceSession.date_start,
    actualPodiumForGp
  );

  const [activePickerSpot, setActivePickerSpot] = useState<1 | 2 | 3 | null>(null);
  const [driverSearch, setDriverSearch] = useState<string>('');
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);

  const getDriver = (code: string | null) => {
    if (!code) return null;
    return ALL_F1_DRIVERS.find((d) => d.code === code) || null;
  };

  const d1 = getDriver(prediction.p1);
  const d2 = getDriver(prediction.p2);
  const d3 = getDriver(prediction.p3);

  const openPicker = (spot: 1 | 2 | 3) => {
    if (isLocked) {
      triggerHaptic('warning');
      return;
    }
    triggerHaptic('selection');
    setActivePickerSpot(spot);
    setDriverSearch('');
  };

  const handleSelectDriver = (code: string) => {
    if (!activePickerSpot) return;
    setPick(activePickerSpot, code);
    setActivePickerSpot(null);
  };

  const filteredDrivers = ALL_F1_DRIVERS.filter(
    (d) =>
      d.code.toLowerCase().includes(driverSearch.toLowerCase()) ||
      d.name.toLowerCase().includes(driverSearch.toLowerCase()) ||
      d.team.toLowerCase().includes(driverSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-4 pb-12 transition-colors duration-200">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            triggerHaptic('light');
            onBackToHub?.();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:text-slate-900 dark:hover:text-white transition shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Hub</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Simulation Toggle for Post-Race Celebratory View */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setSimulatedFinish(!simulatedFinish);
            }}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 border ${
              simulatedFinish
                ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>{simulatedFinish ? 'Race Finished' : 'Pre-Race Mode'}</span>
          </button>

          {/* Social Proof Card Export */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setIsShareModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-racing-red text-white text-xs font-bold shadow-glow-red hover:brightness-110 active:scale-95 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export Card</span>
          </button>
        </div>
      </div>

      {/* Hero Header & Lock-in Countdown Timer */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 p-4 shadow-xl">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-36 h-36 bg-amber-500/15 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-racing-gold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" /> Podium Predictor // Round {grandPrix.round}
          </span>

          {isLocked ? (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30 text-[11px]">
              <Lock className="w-3 h-3" /> Picks Locked
            </span>
          ) : (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/30 text-[11px]">
              <Clock className="w-3 h-3" />
              Locks in: {String(timeLeft.hours).padStart(2, '0')}:
              {String(timeLeft.minutes).padStart(2, '0')}:
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
          )}
        </div>

        <h2 className="text-xl font-black text-slate-950 dark:text-white tracking-tight">
          {grandPrix.name}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {grandPrix.circuit} • Lock in P1, P2 & P3 before the lights go out!
        </p>

        {/* Scoring Rules Pill */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 text-center text-[10px]">
          <div className="bg-slate-100 dark:bg-slate-950/60 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block font-medium">Exact Spot</span>
            <span className="font-bold text-amber-600 dark:text-racing-gold">+25 pts</span>
          </div>
          <div className="bg-slate-100 dark:bg-slate-950/60 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block font-medium">Any Podium</span>
            <span className="font-bold text-cyan-600 dark:text-racing-cyan">+10 pts</span>
          </div>
          <div className="bg-slate-100 dark:bg-slate-950/60 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 block font-medium">Trifecta Bonus</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">+50 pts (125 max)</span>
          </div>
        </div>
      </div>

      {/* Post-Race Celebratory Outcome Banner (When Results Available or Simulated) */}
      {simulatedFinish && (
        <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-red-500/20 border border-amber-500/40 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 shadow-glow-gold">
                <Crown className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  Official Race Outcome
                  {scoreBreakdown.isTrifecta && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-black">
                      PERFECT TRIFECTA
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Actual Podium: 1st {actualPodiumForGp[0]} • 2nd {actualPodiumForGp[1]} • 3rd {actualPodiumForGp[2]}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-amber-600 dark:text-racing-gold block leading-none font-mono">
                {scoreBreakdown.totalPoints}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Points Earned
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-amber-500/20 text-center text-xs">
            {scoreBreakdown.items.map((item) => (
              <div
                key={item.spot}
                className="p-2 rounded-xl bg-white/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800"
              >
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{item.spot}</div>
                <div className="font-black text-xs text-slate-900 dark:text-white">
                  {item.predictedCode || '-'} vs {item.actualCode}
                </div>
                <div
                  className={`text-[10px] font-bold mt-0.5 ${
                    item.status === 'exact'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : item.status === 'podium'
                      ? 'text-cyan-600 dark:text-cyan-400'
                      : 'text-slate-400'
                  }`}
                >
                  +{item.points} pts
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive 3-Tier Podium Stage */}
      <div className="relative rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-xl flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Interactive Podium Picker
          </span>

          <div className="flex items-center gap-1.5">
            {/* Quick Randomize / Shake Button */}
            <button
              disabled={isLocked}
              onClick={randomizePicks}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition ${
                isLocked
                  ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-100 dark:bg-slate-800'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 active:scale-95'
              }`}
            >
              <Dices className="w-3.5 h-3.5 text-indigo-500" />
              <span>Shake to Pick</span>
            </button>

            {/* Clear / Reset */}
            {hasAllPicks && !isLocked && (
              <button
                onClick={resetPicks}
                className="p-1 rounded-lg text-slate-400 hover:text-red-500 transition"
                title="Reset picks"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Podium Pedestals Container */}
        <div className="w-full max-w-sm flex items-end justify-center gap-2 pt-6 pb-2 min-h-[300px]">
          {/* P2: Silver Pedestal (Left) */}
          <div className="flex-1 flex flex-col items-center">
            {/* Driver Card Above Pedestal */}
            <button
              onClick={() => openPicker(2)}
              className={`w-full p-2.5 rounded-2xl border transition-all flex flex-col items-center text-center relative ${
                d2
                  ? 'bg-slate-50 dark:bg-slate-850 border-slate-300 dark:border-slate-700 shadow-md'
                  : 'bg-slate-100/70 dark:bg-slate-900/50 border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              {d2 ? (
                <>
                  <div
                    className="w-full h-1.5 rounded-full mb-1.5"
                    style={{ backgroundColor: d2.color }}
                  ></div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-bold">
                    #{d2.number}
                  </span>
                  <span className="text-base font-black text-slate-950 dark:text-white tracking-tight">
                    {d2.code}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate w-full">
                    {d2.name}
                  </span>
                  {!isLocked && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearPick(2);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px]"
                    >
                      ×
                    </button>
                  )}
                </>
              ) : (
                <div className="py-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 flex flex-col items-center gap-0.5">
                  <span className="text-base font-black text-slate-400">+</span>
                  <span>Pick P2</span>
                </div>
              )}
            </button>

            {/* Pedestal Block P2 (Silver) */}
            <div
              onClick={() => openPicker(2)}
              className="w-full mt-2 h-24 rounded-t-2xl bg-gradient-to-b from-slate-300 via-slate-400 to-slate-500 dark:from-slate-700 dark:via-slate-800 dark:to-slate-900 border-t-2 border-x-2 border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center shadow-lg cursor-pointer transition hover:brightness-105"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 flex items-center justify-center font-black text-sm text-slate-700 dark:text-slate-200 shadow-sm">
                2
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-800 dark:text-slate-300 mt-1 uppercase">
                Silver
              </span>
            </div>
          </div>

          {/* P1: Gold Pedestal (Center - Tallest) */}
          <div className="flex-1 flex flex-col items-center -mt-6">
            {/* Crown / Winner Badge */}
            <div className="mb-1 text-amber-500 animate-bounce">
              <Crown className="w-6 h-6 fill-amber-400 text-amber-500" />
            </div>

            {/* Driver Card Above Pedestal */}
            <button
              onClick={() => openPicker(1)}
              className={`w-full p-2.5 rounded-2xl border transition-all flex flex-col items-center text-center relative ${
                d1
                  ? 'bg-amber-50/70 dark:bg-slate-850 border-amber-400/80 dark:border-amber-500/50 shadow-glow-gold/20'
                  : 'bg-slate-100/70 dark:bg-slate-900/50 border-dashed border-amber-400/40 dark:border-amber-500/30 hover:border-amber-500'
              }`}
            >
              {d1 ? (
                <>
                  <div
                    className="w-full h-1.5 rounded-full mb-1.5"
                    style={{ backgroundColor: d1.color }}
                  ></div>
                  <span className="text-[10px] font-mono text-amber-600 dark:text-racing-gold font-bold">
                    #{d1.number} WINNER
                  </span>
                  <span className="text-lg font-black text-slate-950 dark:text-white tracking-tight">
                    {d1.code}
                  </span>
                  <span className="text-[10px] text-slate-600 dark:text-slate-400 truncate w-full">
                    {d1.name}
                  </span>
                  {!isLocked && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearPick(1);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px]"
                    >
                      ×
                    </button>
                  )}
                </>
              ) : (
                <div className="py-3 text-[11px] font-bold text-amber-600 dark:text-amber-400 flex flex-col items-center gap-0.5">
                  <span className="text-lg font-black text-amber-500">+</span>
                  <span>Pick P1 Winner</span>
                </div>
              )}
            </button>

            {/* Pedestal Block P1 (Gold - Tallest) */}
            <div
              onClick={() => openPicker(1)}
              className="w-full mt-2 h-32 rounded-t-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 dark:from-amber-600 dark:via-yellow-700 dark:to-slate-900 border-t-2 border-x-2 border-amber-300 dark:border-amber-400 flex flex-col items-center justify-center shadow-glow-gold cursor-pointer transition hover:brightness-105"
            >
              <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-950 border border-amber-400 dark:border-amber-300 flex items-center justify-center font-black text-base text-amber-600 dark:text-amber-400 shadow-sm">
                1
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-950 dark:text-amber-200 mt-1 uppercase">
                Champion
              </span>
            </div>
          </div>

          {/* P3: Bronze Pedestal (Right) */}
          <div className="flex-1 flex flex-col items-center">
            {/* Driver Card Above Pedestal */}
            <button
              onClick={() => openPicker(3)}
              className={`w-full p-2.5 rounded-2xl border transition-all flex flex-col items-center text-center relative ${
                d3
                  ? 'bg-slate-50 dark:bg-slate-850 border-orange-300/80 dark:border-orange-600/40 shadow-md'
                  : 'bg-slate-100/70 dark:bg-slate-900/50 border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              {d3 ? (
                <>
                  <div
                    className="w-full h-1.5 rounded-full mb-1.5"
                    style={{ backgroundColor: d3.color }}
                  ></div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-bold">
                    #{d3.number}
                  </span>
                  <span className="text-base font-black text-slate-950 dark:text-white tracking-tight">
                    {d3.code}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate w-full">
                    {d3.name}
                  </span>
                  {!isLocked && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearPick(3);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center text-[10px]"
                    >
                      ×
                    </button>
                  )}
                </>
              ) : (
                <div className="py-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 flex flex-col items-center gap-0.5">
                  <span className="text-base font-black text-slate-400">+</span>
                  <span>Pick P3</span>
                </div>
              )}
            </button>

            {/* Pedestal Block P3 (Bronze) */}
            <div
              onClick={() => openPicker(3)}
              className="w-full mt-2 h-20 rounded-t-2xl bg-gradient-to-b from-orange-300 via-orange-400 to-orange-600 dark:from-amber-800 dark:via-amber-900 dark:to-slate-950 border-t-2 border-x-2 border-orange-300 dark:border-amber-700 flex flex-col items-center justify-center shadow-lg cursor-pointer transition hover:brightness-105"
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-orange-300 dark:border-amber-700 flex items-center justify-center font-black text-sm text-amber-800 dark:text-amber-300 shadow-sm">
                3
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-950 dark:text-amber-200 mt-1 uppercase">
                Bronze
              </span>
            </div>
          </div>
        </div>

        {/* Lock-In Action CTA Bar */}
        <div className="w-full max-w-sm mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          {isLocked ? (
            <div className="w-full flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Picks Locked & Verified
              </span>
              <button
                onClick={unlockPicks}
                className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center gap-1 underline"
              >
                <Unlock className="w-3 h-3" />
                Unlock
              </button>
            </div>
          ) : (
            <button
              onClick={lockInPicks}
              disabled={!hasAllPicks}
              className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 ${
                hasAllPicks
                  ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 shadow-glow-gold hover:brightness-110 active:scale-95'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-300 dark:border-slate-700'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>{hasAllPicks ? 'Lock In Podium Picks' : 'Select All 3 Finishers to Lock'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Driver Bottom Sheet Picker */}
      {activePickerSpot && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-3xl p-4 shadow-2xl flex flex-col max-h-[82vh] animate-slideUp">
            {/* Sheet Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div
                  className={`p-2 rounded-xl text-xs font-black uppercase ${
                    activePickerSpot === 1
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                      : activePickerSpot === 2
                      ? 'bg-slate-300/40 dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 border border-slate-400/30'
                      : 'bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/30'
                  }`}
                >
                  P{activePickerSpot}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Select {activePickerSpot === 1 ? 'Race Winner' : `P${activePickerSpot} Finisher`}
                  </h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Active 20-Car Formula 1 Grid
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActivePickerSpot(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative mt-3 mb-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={driverSearch}
                onChange={(e) => setDriverSearch(e.target.value)}
                placeholder="Search driver, number, or team..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* 20 Active Drivers List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredDrivers.map((driver) => {
                const isSelectedInCurrentSpot =
                  (activePickerSpot === 1 && prediction.p1 === driver.code) ||
                  (activePickerSpot === 2 && prediction.p2 === driver.code) ||
                  (activePickerSpot === 3 && prediction.p3 === driver.code);

                const existingSpot =
                  prediction.p1 === driver.code
                    ? 'P1'
                    : prediction.p2 === driver.code
                    ? 'P2'
                    : prediction.p3 === driver.code
                    ? 'P3'
                    : null;

                return (
                  <button
                    key={driver.code}
                    onClick={() => handleSelectDriver(driver.code)}
                    className={`w-full p-3 flex items-center justify-between text-left transition hover:bg-slate-50 dark:hover:bg-slate-850/80 ${
                      isSelectedInCurrentSpot
                        ? 'bg-amber-50/50 dark:bg-amber-950/20'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Team Color Vertical Stripe */}
                      <div
                        className="w-1.5 h-9 rounded-full"
                        style={{ backgroundColor: driver.color }}
                      ></div>

                      {/* Driver Number Monospace Badge */}
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center font-mono font-bold text-xs text-slate-700 dark:text-slate-300">
                        #{driver.number}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-slate-900 dark:text-white font-mono">
                            {driver.code}
                          </span>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {driver.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                          {driver.team}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSelectedInCurrentSpot ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Selected
                        </span>
                      ) : existingSpot ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                          In {existingSpot} (Swap)
                        </span>
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 1080x1920 Branded Social Card Modal */}
      <PredictionCardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        grandPrixName={grandPrix.name}
        circuitName={grandPrix.circuit}
        roundNumber={grandPrix.round}
        picks={{ p1: prediction.p1, p2: prediction.p2, p3: prediction.p3 }}
        scoreBreakdown={simulatedFinish ? scoreBreakdown : null}
        isLocked={isLocked}
      />
    </div>
  );
};
