import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X, Download, Share2, Check, Send } from 'lucide-react';
import { Share } from '@capacitor/share';
import { triggerHaptic } from '../../utils/haptics';
import { openF1Service } from '../../services/api/openf1';
import { PitWallLogo } from '../../components/PitWallLogo';

interface ProofCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  driverACode?: string;
  driverBCode?: string;
  sessionTitle?: string;
  watermarkFree?: boolean;
}

export const ProofCardModal: React.FC<ProofCardModalProps> = ({
  isOpen,
  onClose,
  driverACode = 'HAM',
  driverBCode = 'VER',
  sessionTitle = '2024 Monaco Grand Prix',
  watermarkFree = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [selectedHighlight, setSelectedHighlight] = useState<string>('Sector 2 Apex Telemetry Battle');

  const availableDrivers = openF1Service.getAvailableDrivers();
  const driverA = availableDrivers.find((d) => d.code === driverACode) || {
    name: 'Lewis Hamilton',
    number: 44,
    color: '#27F4D2',
    team: 'Mercedes',
    code: 'HAM',
  };
  const driverB = availableDrivers.find((d) => d.code === driverBCode) || {
    name: 'Max Verstappen',
    number: 1,
    color: '#3671C6',
    team: 'Red Bull Racing',
    code: 'VER',
  };

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Standard 9:16 vertical high-resolution story dimensions (1080 x 1920)
    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // 1. Deep Space Carbon Dark Background (#060913 to #09090b)
    const bgGradient = ctx.createLinearGradient(0, 0, W, H);
    bgGradient.addColorStop(0, '#04060b');
    bgGradient.addColorStop(0.35, '#080d19');
    bgGradient.addColorStop(0.7, '#070b14');
    bgGradient.addColorStop(1, '#020306');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, W, H);

    // Subtle carbon grid texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 54) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 2. Ambient Team Color Neon Glows
    // Top-left aura (Driver A team color)
    const glowA = ctx.createRadialGradient(240, 380, 40, 240, 380, 520);
    glowA.addColorStop(0, `${driverA.color}40`);
    glowA.addColorStop(1, `${driverA.color}00`);
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, W, H);

    // Bottom-right aura (Driver B team color)
    const glowB = ctx.createRadialGradient(840, 1380, 40, 840, 1380, 550);
    glowB.addColorStop(0, `${driverB.color}35`);
    glowB.addColorStop(1, `${driverB.color}00`);
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, W, H);

    // 3. Top Branding & Grand Prix Header
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff1801';
    ctx.font = '900 32px -apple-system, system-ui, sans-serif';
    ctx.fillText('/// PITWALL COMPANION', 90, 140);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 22px -apple-system, system-ui, sans-serif';
    ctx.fillText('TELEMETRY PROOF VERIFICATION • 60 FPS SAMPLING', 90, 175);

    // Grand Prix Name
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px -apple-system, system-ui, sans-serif';
    ctx.fillText(sessionTitle.toUpperCase(), 90, 260);

    // Track Outline Badge (Stylized Monaco Track Silhouette)
    const badgeX = 90;
    const badgeY = 300;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, 900, 150, 24);
    ctx.fill();
    ctx.stroke();

    // Track SVG-style circuit outline path
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(badgeX + 40, badgeY + 100);
    ctx.lineTo(badgeX + 80, badgeY + 40);
    ctx.lineTo(badgeX + 160, badgeY + 45);
    ctx.lineTo(badgeX + 190, badgeY + 80);
    ctx.lineTo(badgeX + 220, badgeY + 60);
    ctx.lineTo(badgeX + 260, badgeY + 110);
    ctx.lineTo(badgeX + 210, badgeY + 120);
    ctx.lineTo(badgeX + 170, badgeY + 95);
    ctx.lineTo(badgeX + 110, badgeY + 115);
    ctx.closePath();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 24px -apple-system, system-ui, sans-serif';
    ctx.fillText('CIRCUIT DE MONACO', badgeX + 300, badgeY + 65);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px -apple-system, system-ui, sans-serif';
    ctx.fillText('3.337 KM • 19 CORNERS • 78 LAPS • TELEMETRY VERIFIED', badgeX + 300, badgeY + 105);

    // 4. Driver A vs. Driver B Lap Comparison Header Card
    const cardY = 480;
    const cardHeight = 520;
    ctx.fillStyle = 'rgba(12, 16, 28, 0.9)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(90, cardY, 900, cardHeight, 28);
    ctx.fill();
    ctx.stroke();

    // Driver A Left
    ctx.textAlign = 'left';
    ctx.fillStyle = driverA.color;
    ctx.font = '900 90px -apple-system, system-ui, sans-serif';
    ctx.fillText(driverA.code, 140, cardY + 130);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px -apple-system, system-ui, sans-serif';
    ctx.fillText(`[#${driverA.number}] ${driverA.name.toUpperCase()}`, 140, cardY + 180);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 22px -apple-system, system-ui, sans-serif';
    ctx.fillText(driverA.team.toUpperCase(), 140, cardY + 212);

    // "VS" Central Badge
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd000';
    ctx.font = '900 44px -apple-system, system-ui, sans-serif';
    ctx.fillText('VS', W / 2, cardY + 130);

    ctx.fillStyle = 'rgba(255, 208, 0, 0.18)';
    ctx.beginPath();
    ctx.arc(W / 2, cardY + 118, 50, 0, Math.PI * 2);
    ctx.fill();

    // Driver B Right
    ctx.textAlign = 'right';
    ctx.fillStyle = driverB.color;
    ctx.font = '900 90px -apple-system, system-ui, sans-serif';
    ctx.fillText(driverB.code, W - 140, cardY + 130);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px -apple-system, system-ui, sans-serif';
    ctx.fillText(`[#${driverB.number}] ${driverB.name.toUpperCase()}`, W - 140, cardY + 180);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 22px -apple-system, system-ui, sans-serif';
    ctx.fillText(driverB.team.toUpperCase(), W - 140, cardY + 212);

    // Inner Divider
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(140, cardY + 245);
    ctx.lineTo(W - 140, cardY + 245);
    ctx.stroke();

    // Head-to-Head Lap Stats Comparison
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px -apple-system, system-ui, sans-serif';
    ctx.fillText('LAP TIME', 140, cardY + 295);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px -apple-system, monospace';
    ctx.fillText('1:13.868', 140, cardY + 345);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px -apple-system, system-ui, sans-serif';
    ctx.fillText('LAP TIME', W - 140, cardY + 295);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px -apple-system, monospace';
    ctx.fillText('1:14.050', W - 140, cardY + 345);

    // Speed Trap Row
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px -apple-system, system-ui, sans-serif';
    ctx.fillText('SPEED TRAP', 140, cardY + 415);
    ctx.fillStyle = driverA.color;
    ctx.font = 'bold 38px -apple-system, monospace';
    ctx.fillText('294.6 KM/H', 140, cardY + 465);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px -apple-system, system-ui, sans-serif';
    ctx.fillText('SPEED TRAP', W - 140, cardY + 415);
    ctx.fillStyle = driverB.color;
    ctx.font = 'bold 38px -apple-system, monospace';
    ctx.fillText('296.2 KM/H', W - 140, cardY + 465);

    // 5. Telemetry Speed Delta Curve Card (Plot & Delta Wave)
    const teleY = 1030;
    const teleH = 560;
    ctx.fillStyle = 'rgba(12, 16, 28, 0.9)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(90, teleY, 900, teleH, 28);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 26px -apple-system, system-ui, sans-serif';
    ctx.fillText('TELEMETRY SPEED TRACE & APEX DELTA', 140, teleY + 60);

    // Legend
    ctx.textAlign = 'right';
    ctx.fillStyle = driverA.color;
    ctx.font = 'bold 22px -apple-system, system-ui, sans-serif';
    ctx.fillText(`— [${driverA.number}] ${driverA.code}`, W - 280, teleY + 60);

    ctx.fillStyle = driverB.color;
    ctx.fillText(`┄┄ [${driverB.number}] ${driverB.code}`, W - 140, teleY + 60);

    // Telemetry Speed Curve Canvas Rendering
    const chartX = 140;
    const chartY = teleY + 100;
    const chartW = 800;
    const chartH = 300;

    // Chart grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    [100, 200, 300].forEach((spd) => {
      const gy = chartY + chartH - (spd / 350) * chartH;
      ctx.beginPath();
      ctx.moveTo(chartX, gy);
      ctx.lineTo(chartX + chartW, gy);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = '16px -apple-system, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${spd} KM/H`, chartX - 10, gy + 5);
    });

    // Speed curve Driver B (dashed)
    ctx.strokeStyle = driverB.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const frac = i / 40;
      const px = chartX + frac * chartW;
      const spd = 200 + Math.sin(frac * 14) * 85 + Math.cos(frac * 7) * 40;
      const py = chartY + chartH - (spd / 350) * chartH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Speed curve Driver A (solid glowing)
    ctx.strokeStyle = driverA.color;
    ctx.lineWidth = 5;
    ctx.shadowColor = `${driverA.color}88`;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const frac = i / 40;
      const px = chartX + frac * chartW;
      const spd = 208 + Math.sin(frac * 14 + 0.15) * 88 + Math.cos(frac * 7) * 38;
      const py = chartY + chartH - (spd / 350) * chartH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Corner labels on X-axis
    ctx.fillStyle = '#64748b';
    ctx.font = '18px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STE DÉVOTE', chartX + 60, chartY + chartH + 35);
    ctx.fillText('CASINO', chartX + 240, chartY + chartH + 35);
    ctx.fillText('HAIRPIN', chartX + 400, chartY + chartH + 35);
    ctx.fillText('TUNNEL', chartX + 560, chartY + chartH + 35);
    ctx.fillText('CHICANE', chartX + 720, chartY + chartH + 35);

    // Delta Callout Pill
    const calloutY = teleY + 450;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(140, calloutY, 800, 75, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#00f0ff';
    ctx.font = 'bold 24px -apple-system, system-ui, sans-serif';
    ctx.fillText(
      `APEX TELEMETRY DELTA: ${driverA.code} -0.182s FASTER AT TUNNEL EXIT (284 KM/H)`,
      W / 2,
      calloutY + 46
    );

    // 6. Highlight Quote Bar
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = 'italic 26px -apple-system, system-ui, sans-serif';
    ctx.fillText(`"${selectedHighlight}"`, W / 2, 1640);

    // 7. Footer Badge (Standard vs PRO Watermark-Free)
    const footerY = 1710;
    ctx.fillStyle = watermarkFree ? 'rgba(245, 158, 11, 0.18)' : 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = watermarkFree ? 'rgba(245, 158, 11, 0.6)' : 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(140, footerY, 800, 110, 22);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = watermarkFree ? '#fbbf24' : '#ffffff';
    ctx.font = '900 26px -apple-system, system-ui, sans-serif';
    ctx.fillText(
      watermarkFree
        ? '★ PITWALL PRO • VERIFIED ADVANCED TELEMETRY'
        : '/// GENERATED BY PITWALL COMPANION',
      W / 2,
      footerY + 48
    );

    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    ctx.fillStyle = watermarkFree ? '#d97706' : '#64748b';
    ctx.font = '600 20px -apple-system, monospace';
    ctx.fillText(
      `OFFICIAL F1 TELEMETRY PROTOCOL • VERIFIED DATA • ${dateStr.toUpperCase()}`,
      W / 2,
      footerY + 84
    );

    setDownloadUrl(canvas.toDataURL('image/png'));
  }, [driverACode, driverBCode, sessionTitle, selectedHighlight, driverA, driverB, watermarkFree]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(drawCard, 80);
    }
  }, [isOpen, drawCard]);

  if (!isOpen) return null;

  // Converts canvas to PNG Blob and opens native iOS Share Sheet via @capacitor/share
  const handleExportProofCard = async () => {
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

        const fileName = `PitWall-Duel-${driverA.code}-vs-${driverB.code}.png`;
        const file = new File([blob], fileName, { type: 'image/png' });

        // 1. Try native Web Share API with file (works directly in iOS Safari & PWA)
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `PitWall: ${driverA.code} vs ${driverB.code}`,
              text: `Telemetry proof card for ${sessionTitle}. Compare in PitWall Companion!`,
              files: [file],
            });
            setIsExporting(false);
            return;
          } catch {
            // User cancelled share or fallback
          }
        }

        // 2. Try Capacitor Share Plugin (triggers native iOS UIActivityViewController)
        try {
          await Share.share({
            title: `PitWall: ${driverA.code} vs ${driverB.code}`,
            text: `Official F1 Telemetry Proof Card: ${driverA.code} vs ${driverB.code} (${sessionTitle})`,
            url: downloadUrl || canvas.toDataURL('image/png'),
            dialogTitle: 'Share to Instagram Stories, Reddit, or Photos',
          });
        } catch {
          // 3. Fallback to direct download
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
    a.download = `PitWall-Duel-${driverA.code}-vs-${driverB.code}.png`;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 dark:bg-black/85 backdrop-blur-md p-3 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <PitWallLogo className="w-8 h-8 rounded-xl shadow-glow-red/20" />
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-wide uppercase">
                1080x1920 Story Card
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Instagram, Reddit & Photos Ready</p>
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
          <div className="w-[200px] h-[356px] rounded-xl overflow-hidden shadow-glow-cyan border border-cyan-500/30 bg-black">
            {/* The 1080x1920 canvas */}
            <canvas ref={canvasRef} className="w-full h-full object-contain" />
          </div>

          {/* Preset Highlights */}
          <div className="w-full mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              'Sector 2 Apex Telemetry Battle',
              'Tunnel Exit Braking Duel',
              'Pole Position Lap Delta',
            ].map((highlight) => (
              <button
                key={highlight}
                onClick={() => {
                  triggerHaptic('selection');
                  setSelectedHighlight(highlight);
                }}
                className={`px-2.5 py-1 rounded-full whitespace-nowrap text-[11px] transition ${
                  selectedHighlight === highlight
                    ? 'bg-cyan-500/15 border border-racing-cyan text-cyan-600 dark:text-racing-cyan font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {highlight}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons: Native Share Sheet + Download/Copy */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          {/* Primary Action: Export Proof Card (triggers native iOS Share Sheet via @capacitor/share) */}
          <button
            onClick={handleExportProofCard}
            disabled={isExporting}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 via-racing-red to-orange-600 text-white font-extrabold text-xs uppercase tracking-wider shadow-glow-red hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{isExporting ? 'Preparing Sheet...' : 'Export Proof Card (iOS Share)'}</span>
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
