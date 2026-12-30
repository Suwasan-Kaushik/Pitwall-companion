import React, { useState, useEffect } from 'react';
import { X, Star, Cpu, Radio, Sparkles, Check, BellRing } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { PitWallLogo } from './PitWallLogo';

const STORAGE_INTENT_KEY = 'pitwall_pro_notify_registered';

interface ProTeaserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProTeaserModal: React.FC<ProTeaserModalProps> = ({ isOpen, onClose }) => {
  const [isNotified, setIsNotified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_INTENT_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [emailInput, setEmailInput] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(isNotified);

  useEffect(() => {
    if (isOpen) {
      triggerHaptic('light');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNotifyMe = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('success');
    try {
      localStorage.setItem(STORAGE_INTENT_KEY, 'true');
      if (emailInput) {
        localStorage.setItem('pitwall_pro_notify_email', emailInput);
      }
    } catch {
      // ignore
    }
    setSubmitted(true);
    setIsNotified(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 dark:bg-black/85 backdrop-blur-md p-0 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-sm bg-white dark:bg-gradient-to-b dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-amber-500/40 dark:border-amber-500/30 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <PitWallLogo className="w-9 h-9 rounded-xl shadow-glow-gold/20 border-amber-500/40" />
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-500/90 flex items-center justify-center shadow-sm">
                <Star className="w-2.5 h-2.5 text-slate-950 fill-slate-950" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-black text-slate-950 dark:text-white tracking-wide">PitWall PRO</h3>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                  PREVIEW
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Formula 1 Race Engineer Intelligence</p>
            </div>
          </div>
          <button
            aria-label="Close modal"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feature Highlights */}
        <div className="flex flex-col gap-3 py-1">
          {/* Feature 1: AI Strategy Predictor */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-racing-cyan border border-cyan-500/30 mt-0.5">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                AI Strategy Predictor
                <span className="text-[9px] font-mono text-racing-cyan font-semibold">Q2 2025</span>
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                Monte Carlo pit-window models, tire crossover degradation curves, and real-time undercut probability calculations.
              </p>
            </div>
          </div>

          {/* Feature 2: Live Radio Sentiment Analysis */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80">
            <div className="p-2 rounded-xl bg-red-500/15 text-racing-red border border-red-500/30 mt-0.5">
              <Radio className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Live Radio Sentiment
                <span className="text-[9px] font-mono text-red-500 dark:text-red-400 font-semibold">Q2 2025</span>
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                Automated driver audio NLP transcript analysis: instant alerts on tire frustration, engine heating, and team order friction.
              </p>
            </div>
          </div>

          {/* Feature 3: Quad-Car Telemetry */}
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500 dark:text-amber-300 border border-amber-500/30 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Multi-Car Ghost Overlays
                <span className="text-[9px] font-mono text-amber-500 dark:text-amber-300 font-semibold">IN DEVELOPMENT</span>
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                Compare up to 4 drivers simultaneously with full micro-sector apex deltas and GPS track maps.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action: Measure Click-Through Intent */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
          {submitted ? (
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center gap-1 animate-fadeIn">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                <Check className="w-4 h-4" />
                <span>You're on the VIP Launch List!</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                We'll notify you as soon as the AI Strategy Engine and Live Radio Sentiment models go live.
              </p>
            </div>
          ) : (
            <form onSubmit={handleNotifyMe} className="flex flex-col gap-2">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter email for VIP early access (optional)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-glow-gold hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-2"
              >
                <BellRing className="w-4 h-4" />
                <span>Notify Me at Launch</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
