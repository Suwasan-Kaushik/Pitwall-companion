import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, Download, Share2, Check, Send, Trophy, Star } from 'lucide-react';
import { Share } from '@capacitor/share';
import { triggerHaptic } from '../../utils/haptics';
import { ALL_F1_DRIVERS } from '../../services/api/openf1';
import { PitWallLogo } from '../../components/PitWallLogo';
import { PredictionScoreBreakdown } from './usePredictorStore';

interface PredictionCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  grandPrixName: string;
  circuitName: string;
  roundNumber: number;
  picks: {
    p1: string | null;
    p2: string | null;
    p3: string | null;
  };
  scoreBreakdown?: PredictionScoreBreakdown | null;
  isLocked?: boolean;
}

export const PredictionCardModal: React.FC<PredictionCardModalProps> = ({
  isOpen,
  onClose,
  grandPrixName,
  circuitName,
  roundNumber,
  picks,
  scoreBreakdown,
  isLocked = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const getDriver = useCallback((code: string | null) => {
    if (!code) return null;
    return ALL_F1_DRIVERS.find((d) => d.code === code) || {
      code,
      name: code,
      team: 'Formula 1',
      color: '#00F0FF',
      number: 0,
    };
  }, []);

  const d1 = getDriver(picks.p1);
  const d2 = getDriver(picks.p2);
  const d3 = getDriver(picks.p3);

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // 1. Background deep racing slate gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#06080e');
    bgGrad.addColorStop(0.3, '#090d19');
    bgGrad.addColorStop(0.7, '#070a12');
    bgGrad.addColorStop(1, '#030407');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow accents
    const glow1 = ctx.createRadialGradient(250, 400, 10, 250, 400, 500);
    glow1.addColorStop(0, 'rgba(225, 6, 0, 0.18)');
    glow1.addColorStop(1, 'rgba(225, 6, 0, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(850, 600, 10, 850, 600, 550);
    glow2.addColorStop(0, 'rgba(0, 240, 255, 0.14)');
    glow2.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    const glow3 = ctx.createRadialGradient(W / 2, 1100, 10, W / 2, 1100, 600);
    glow3.addColorStop(0, 'rgba(255, 215, 0, 0.12)');
    glow3.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = glow3;
    ctx.fillRect(0, 0, W, H);

    // Grid telemetry lines background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let y = 100; y < H; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = 100; x < W; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // 2. Header & Branding Section
    // Top racing stripe
    const stripeGrad = ctx.createLinearGradient(0, 0, W, 0);
    stripeGrad.addColorStop(0, '#E10600');
    stripeGrad.addColorStop(0.5, '#FF8000');
    stripeGrad.addColorStop(1, '#00F0FF');
    ctx.fillStyle = stripeGrad;
    ctx.fillRect(0, 0, W, 12);

    // PW Monogram Badge
    const badgeX = 80;
    const badgeY = 90;
    const badgeSize = 110;

    ctx.save();
    ctx.shadowColor = 'rgba(225, 6, 0, 0.4)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#0f1422';
    ctx.strokeStyle = '#27324d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, 24);
    ctx.fill();
    ctx.stroke();

    // Monogram Italic Letters
    ctx.shadowColor = 'transparent';
    ctx.font = '900 italic 54px -apple-system, sans-serif';
    ctx.fillStyle = '#E10600';
    ctx.fillText('P', badgeX + 22, badgeY + 76);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('W', badgeX + 54, badgeY + 76);

    // Speed slit cyan accent
    ctx.fillStyle = '#00F0FF';
    ctx.fillRect(badgeX + 20, badgeY + 84, 70, 5);
    ctx.restore();

    // App Title & Tagline
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 38px -apple-system, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('PITWALL COMPANION', badgeX + badgeSize + 28, badgeY + 50);

    ctx.fillStyle = '#00F0FF';
    ctx.font = '700 22px -apple-system, monospace';
    ctx.fillText('OFFICIAL PODIUM PREDICTOR PROTOCOL', badgeX + badgeSize + 28, badgeY + 86);

    // Grand Prix Header Banner
    const bannerY = 250;
    ctx.fillStyle = 'rgba(20, 27, 45, 0.7)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(80, bannerY, W - 160, 160, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 20px -apple-system, monospace';
    ctx.fillText(`ROUND ${roundNumber} // 2024 FIA FORMULA ONE WORLD CHAMPIONSHIP™`, 116, bannerY + 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 48px -apple-system, sans-serif';
    ctx.fillText(grandPrixName.toUpperCase(), 116, bannerY + 104);

    ctx.fillStyle = '#00F0FF';
    ctx.font = '600 22px -apple-system, sans-serif';
    ctx.fillText(`📍 ${circuitName} • Official Verified Picks`, 116, bannerY + 140);

    // Lock-in Status Pill
    ctx.save();
    ctx.fillStyle = isLocked ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)';
    ctx.strokeStyle = isLocked ? '#10b981' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(W - 340, bannerY + 36, 210, 44, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isLocked ? '#34d399' : '#fbbf24';
    ctx.font = '800 18px -apple-system, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isLocked ? '🔒 LOCKED IN' : '⏱️ PRE-RACE', W - 235, bannerY + 64);
    ctx.restore();

    // 3. Main Center Stage: 3-Tier Podium Pedestals
    const podiumBaselineY = 1380;
    const p1X = W / 2;
    const p2X = W / 2 - 270;
    const p3X = W / 2 + 270;

    // Helper: Draw single pedestal
    const drawPedestal = (
      x: number,
      width: number,
      height: number,
      stepNum: string,
      color: string,
      glowColor: string,
      label: string,
      driver: ReturnType<typeof getDriver>
    ) => {
      const topY = podiumBaselineY - height;

      ctx.save();
      // Pedestal glow
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 35;

      // Pedestal 3D column
      const colGrad = ctx.createLinearGradient(x - width / 2, topY, x + width / 2, podiumBaselineY);
      colGrad.addColorStop(0, '#1c2438');
      colGrad.addColorStop(0.5, '#121724');
      colGrad.addColorStop(1, '#090d16');

      ctx.fillStyle = colGrad;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x - width / 2, topY, width, height, [24, 24, 8, 8]);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Top step highlight bar
      ctx.fillStyle = color;
      ctx.fillRect(x - width / 2 + 10, topY, width - 20, 8);

      // Number badge on pedestal front
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.arc(x, topY + 70, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = '900 46px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(stepNum, x, topY + 86);
      ctx.restore();

      // Label below step number
      ctx.fillStyle = '#94a3b8';
      ctx.font = '800 18px -apple-system, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, topY + 138);

      // Driver Card Floating Above Pedestal
      const cardW = width + 20;
      const cardH = 250;
      const cardY = topY - cardH - 24;

      ctx.save();
      ctx.shadowColor = driver ? `${driver.color}66` : 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 25;

      const cardBg = ctx.createLinearGradient(x - cardW / 2, cardY, x + cardW / 2, cardY + cardH);
      cardBg.addColorStop(0, '#1a2236');
      cardBg.addColorStop(1, '#0d121e');
      ctx.fillStyle = cardBg;
      ctx.strokeStyle = driver ? driver.color : '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x - cardW / 2, cardY, cardW, cardH, 24);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (driver) {
        // Driver team color stripe
        ctx.fillStyle = driver.color;
        ctx.fillRect(x - cardW / 2, cardY, 12, cardH);

        // Driver Number badge
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.roundRect(x + cardW / 2 - 76, cardY + 16, 60, 38, 10);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 24px -apple-system, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`#${driver.number}`, x + cardW / 2 - 46, cardY + 43);

        // 3-letter driver code
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 64px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(driver.code, x, cardY + 110);

        // Full driver name
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 24px -apple-system, sans-serif';
        ctx.fillText(driver.name, x, cardY + 165);

        // Team Name Pill
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x - cardW / 2 + 24, cardY + 192, cardW - 48, 38, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = driver.color;
        ctx.font = '800 17px -apple-system, sans-serif';
        ctx.fillText(driver.team.toUpperCase(), x, cardY + 217);
      } else {
        // Empty state
        ctx.fillStyle = '#64748b';
        ctx.font = '700 32px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NO PICK', x, cardY + 130);
      }
    };

    // Draw P2 (Silver, height 380)
    drawPedestal(
      p2X,
      250,
      380,
      '2',
      '#C0C0C0',
      'rgba(192, 192, 192, 0.35)',
      'RUNNER UP',
      d2
    );

    // Draw P1 (Gold, height 480 - tallest center)
    drawPedestal(
      p1X,
      280,
      480,
      '1',
      '#FFD700',
      'rgba(255, 215, 0, 0.45)',
      'RACE WINNER',
      d1
    );

    // Draw P3 (Bronze, height 310)
    drawPedestal(
      p3X,
      250,
      310,
      '3',
      '#CD7F32',
      'rgba(205, 127, 50, 0.35)',
      'PODIUM STEP',
      d3
    );

    // 4. Score or Points Highlight Banner
    const scoreY = 1440;
    if (scoreBreakdown && scoreBreakdown.isCalculated) {
      ctx.save();
      const scoreGrad = ctx.createLinearGradient(80, scoreY, W - 80, scoreY);
      scoreGrad.addColorStop(0, scoreBreakdown.isTrifecta ? 'rgba(255, 215, 0, 0.25)' : 'rgba(0, 240, 255, 0.18)');
      scoreGrad.addColorStop(1, 'rgba(225, 6, 0, 0.25)');
      ctx.fillStyle = scoreGrad;
      ctx.strokeStyle = scoreBreakdown.isTrifecta ? '#FFD700' : '#00F0FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(80, scoreY, W - 160, 160, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = scoreBreakdown.isTrifecta ? '#FFD700' : '#00F0FF';
      ctx.font = '900 24px -apple-system, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        scoreBreakdown.isTrifecta
          ? '👑 PERFECT PODIUM TRIFECTA ACHIEVED! (+50 BONUS)'
          : '🏁 OFFICIAL RACE OUTCOME CALCULATED',
        W / 2,
        scoreY + 54
      );

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 62px -apple-system, sans-serif';
      ctx.fillText(`${scoreBreakdown.totalPoints} / 125 PTS EARNED`, W / 2, scoreY + 120);
      ctx.restore();
    } else {
      // Pre-race hype teaser
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(80, scoreY, W - 160, 140, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD700';
      ctx.font = '800 22px -apple-system, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🏆 PRE-RACE PODIUM LOCK-IN CHALLENGE', W / 2, scoreY + 52);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 20px -apple-system, sans-serif';
      ctx.fillText('Exact Spot: +25 pts • Any Podium: +10 pts • Perfect Trifecta: +50 Bonus pts', W / 2, scoreY + 95);
      ctx.restore();
    }

    // 5. Sleek Watermark & Verification Footer
    const footerY = 1760;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, footerY);
    ctx.lineTo(W - 80, footerY);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 24px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GENERATED BY PITWALL COMPANION', W / 2, footerY + 50);

    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px -apple-system, monospace';
    ctx.fillText(
      `OFFICIAL F1 FAN PREDICTOR PROTOCOL • IMMUTABLE LOCK-IN • ${dateStr.toUpperCase()}`,
      W / 2,
      footerY + 84
    );

    setDownloadUrl(canvas.toDataURL('image/png'));
  }, [grandPrixName, circuitName, roundNumber, picks, scoreBreakdown, isLocked, d1, d2, d3, getDriver]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(drawCard, 80);
    }
  }, [isOpen, drawCard]);

  if (!isOpen) return null;

  // Converts canvas to PNG Blob and opens native iOS Share Sheet via @capacitor/share
  const handleExportCard = async () => {
    triggerHaptic('heavy');
    setIsExporting(true);

    const canvas = canvasRef.current;
    if (!canvas) {
      setIsExporting(false);
      return;
    }

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsExporting(false);
          return;
        }

        const fileName = `PitWall-Podium-Prediction-${grandPrixName.replace(/\s+/g, '-')}.png`;
        const file = new File([blob], fileName, { type: 'image/png' });

        // 1. Try native Web Share API with file (works directly in iOS Safari & PWA)
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `PitWall Podium Prediction: ${grandPrixName}`,
              text: `Here are my P1, P2, P3 podium picks for the ${grandPrixName} on PitWall Companion!`,
              files: [file],
            });
            setIsExporting(false);
            return;
          } catch {
            // User cancelled share or fallback
          }
        }

        // 2. Try Capacitor Share Plugin
        try {
          if (downloadUrl) {
            await Share.share({
              title: `PitWall Podium Prediction: ${grandPrixName}`,
              text: `My P1/P2/P3 podium picks for ${grandPrixName}! Compare on PitWall Companion.`,
              url: downloadUrl,
              dialogTitle: 'Share Prediction Card',
            });
          }
        } catch {
          // Fallback to direct download
          handleDownload();
        }

        setIsExporting(false);
      }, 'image/png');
    } catch {
      handleDownload();
      setIsExporting(false);
    }
  };

  const handleDownload = () => {
    triggerHaptic('success');
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `PitWall-Podium-Prediction-${grandPrixName.replace(/\s+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopy = async () => {
    triggerHaptic('medium');
    if (!downloadUrl) return;
    try {
      const blob = await (await fetch(downloadUrl)).blob();
      if (navigator.clipboard && 'write' in navigator.clipboard) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      handleDownload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <PitWallLogo className="w-8 h-8 rounded-xl shadow-glow-gold/20" />
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-wide uppercase flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                Podium Proof Card
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">1080x1920 Story Ready</p>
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

        {/* 1080x1920 Canvas Preview Container */}
        <div className="flex-1 overflow-auto py-3 flex flex-col items-center">
          <div className="w-[200px] h-[356px] rounded-xl overflow-hidden shadow-glow-gold border border-amber-500/40 bg-black">
            <canvas ref={canvasRef} className="w-full h-full object-contain" />
          </div>

          <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-600 dark:text-slate-400">
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-semibold">Picks: P1 ({picks.p1 || '-'}), P2 ({picks.p2 || '-'}), P3 ({picks.p3 || '-'})</span>
          </div>
        </div>

        {/* Action Buttons: Native Share Sheet + Download/Copy */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleExportCard}
            disabled={isExporting}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-glow-gold hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{isExporting ? 'Preparing Sheet...' : 'Export Prediction Card (iOS Share)'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs border border-slate-300 dark:border-slate-700 active:scale-95 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Image!' : 'Copy to Clipboard'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs border border-slate-300 dark:border-slate-700 active:scale-95 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save 1080x1920 PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
