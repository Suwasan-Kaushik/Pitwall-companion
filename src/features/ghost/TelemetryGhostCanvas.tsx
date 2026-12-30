import React, { useRef, useEffect, useCallback } from 'react';
import { DriverLapTelemetry } from '../../types';
import { triggerHaptic } from '../../utils/haptics';
import { useTheme } from '../../context/ThemeContext';

interface TelemetryGhostCanvasProps {
  telemetryA: DriverLapTelemetry;
  telemetryB: DriverLapTelemetry;
  scrubberIndex: number;
  onScrub: (index: number) => void;
  isProUnlocked?: boolean;
  showDrsZones?: boolean;
  showRpmShiftPoints?: boolean;
}

const CIRCUIT_CORNERS = [
  { distance: 280, label: 'T1 Ste Dévote' },
  { distance: 820, label: 'Massenet' },
  { distance: 1350, label: 'Hairpin' },
  { distance: 1780, label: 'Tunnel' },
  { distance: 2200, label: 'Chicane' },
  { distance: 2650, label: 'Tabac' },
  { distance: 3080, label: 'Rascasse' },
];

export const TelemetryGhostCanvas: React.FC<TelemetryGhostCanvasProps> = ({
  telemetryA,
  telemetryB,
  scrubberIndex,
  onScrub,
  isProUnlocked = false,
  showDrsZones = false,
  showRpmShiftPoints = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const lastHapticCornerRef = useRef<number>(-1);
  const { isDark } = useTheme();

  // Render chart onto high-DPI canvas
  const renderChart = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth || 360;
    const height = 295; // Total canvas height (Plot 1 + Plot 2)
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    // Apply high-DPI backing buffer
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Layout partitions
    const plot1Top = 22;
    const plot1Height = 138; // Speed graph (0 to 350 km/h)
    const plot1Bottom = plot1Top + plot1Height;

    const plot2Top = plot1Bottom + 40; // Throttle & Brake graph
    const plot2Height = 65;
    const plot2Bottom = plot2Top + plot2Height;

    const paddingLeft = 44;
    const paddingRight = 14;
    const chartWidth = width - paddingLeft - paddingRight;

    // 1. Canvas Background (Theme-Adaptive: Deep Dark #060913 vs Crisp Bright #ffffff)
    ctx.fillStyle = isDark ? '#060913' : '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Plot 1 Channel Title (Cleanly placed outside graph area)
    ctx.textAlign = 'left';
    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = 'bold 9px -apple-system, sans-serif';
    ctx.fillText('SPEED (KM/H)', paddingLeft, plot1Top - 6);

    // 2. Speed Graph (Plot 1) Grid Lines & Y-Axis Labels
    const maxSpeed = 350;
    const speedLevels = [100, 200, 300, 350];

    ctx.lineWidth = 1;
    ctx.font = '9px -apple-system, monospace';
    ctx.textAlign = 'right';

    speedLevels.forEach((spd) => {
      const y = plot1Bottom - (spd / maxSpeed) * plot1Height;
      // Grid line
      ctx.strokeStyle = isDark
        ? spd === 350
          ? 'rgba(255, 255, 255, 0.12)'
          : 'rgba(255, 255, 255, 0.05)'
        : spd === 350
        ? 'rgba(0, 0, 0, 0.15)'
        : 'rgba(0, 0, 0, 0.06)';
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(paddingLeft + chartWidth, y);
      ctx.stroke();

      // Label (Left axis with comfortable margin)
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.fillText(`${spd}`, paddingLeft - 6, y + 3);
    });

    // 3. Circuit Corner Markers & Landmark Guides
    const lapDistance = 3337;
    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.1)';
    ctx.textAlign = 'center';
    ctx.font = '8px -apple-system, sans-serif';

    CIRCUIT_CORNERS.forEach((corner) => {
      const cx = paddingLeft + (corner.distance / lapDistance) * chartWidth;
      ctx.beginPath();
      ctx.moveTo(cx, plot1Top);
      ctx.lineTo(cx, plot1Bottom);
      ctx.stroke();

      ctx.fillStyle = isDark ? '#475569' : '#64748b';
      ctx.fillText(corner.label, cx, plot1Bottom + 12);
    });
    ctx.setLineDash([]);

    // Optional PRO Feature: DRS Zone Overlay
    if (isProUnlocked && showDrsZones) {
      const drsStartX = paddingLeft + (2850 / lapDistance) * chartWidth;
      const drsW = (487 / lapDistance) * chartWidth;
      ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.16)';
      ctx.fillRect(drsStartX, plot1Top, drsW, plot1Height);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 8px -apple-system, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DRS ZONE 1', drsStartX + drsW / 2, plot1Top + 13);
    }

    // 4. Plot 1: Speed Traces (Driver A solid, Driver B dashed)
    const pointsA = telemetryA.telemetry;
    const pointsB = telemetryB.telemetry;
    const totalPts = Math.max(pointsA.length, pointsB.length);

    if (totalPts > 1) {
      // Driver B Speed Trace (Dashed with Driver B team color)
      ctx.strokeStyle = telemetryB.team_color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      pointsB.forEach((pt, i) => {
        const x = paddingLeft + (i / (pointsB.length - 1)) * chartWidth;
        const y = plot1Bottom - (Math.min(maxSpeed, pt.speed_kmh) / maxSpeed) * plot1Height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Driver A Speed Trace (Solid with Driver A team color)
      if (isDark) {
        ctx.shadowColor = telemetryA.team_color;
        ctx.shadowBlur = 6;
      }
      ctx.strokeStyle = telemetryA.team_color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pointsA.forEach((pt, i) => {
        const x = paddingLeft + (i / (pointsA.length - 1)) * chartWidth;
        const y = plot1Bottom - (Math.min(maxSpeed, pt.speed_kmh) / maxSpeed) * plot1Height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow
    }

    // 5. Plot 2: Throttle & Brake Channels (Bottom partition)
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, plot2Top - 14);
    ctx.lineTo(paddingLeft + chartWidth, plot2Top - 14);
    ctx.stroke();

    // Plot 2 Channel Title (Cleanly placed outside graph area, never overlapping traces)
    ctx.textAlign = 'left';
    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.font = 'bold 9px -apple-system, sans-serif';
    ctx.fillText('THROTTLE (%) & BRAKE', paddingLeft, plot2Top - 4);

    const throttleHeight = plot2Height - 20;
    const throttleBottom = plot2Top + throttleHeight;

    // Plot 2 Axis Labels (Left gutter with comfortable margin)
    ctx.textAlign = 'right';
    ctx.font = '9px -apple-system, monospace';

    // 100% Throttle mark
    ctx.fillStyle = isDark ? '#34d399' : '#059669';
    ctx.fillText('100%', paddingLeft - 6, plot2Top + 7);

    // 0% Throttle mark
    ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
    ctx.fillText('0%', paddingLeft - 6, throttleBottom);

    // Driver B throttle trace (dashed)
    ctx.strokeStyle = telemetryB.team_color;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    pointsB.forEach((pt, i) => {
      const x = paddingLeft + (i / (pointsB.length - 1)) * chartWidth;
      const y = throttleBottom - (pt.throttle / 100) * throttleHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Driver A throttle trace (solid)
    ctx.strokeStyle = telemetryA.team_color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    pointsA.forEach((pt, i) => {
      const x = paddingLeft + (i / (pointsA.length - 1)) * chartWidth;
      const y = throttleBottom - (pt.throttle / 100) * throttleHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Brake indicator strip (beneath throttle curve)
    const brakeY = throttleBottom + 6;
    const brakeBarHeight = 7;

    // Brake label in left axis gutter
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 9px -apple-system, monospace';
    ctx.fillText('BRK', paddingLeft - 6, brakeY + 6);

    ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(paddingLeft, brakeY, chartWidth, brakeBarHeight);

    // Active braking zones Driver A
    ctx.fillStyle = '#ef4444';
    pointsA.forEach((pt, i) => {
      if (pt.brake > 10) {
        const x = paddingLeft + (i / (pointsA.length - 1)) * chartWidth;
        const segW = Math.max(2, chartWidth / pointsA.length);
        ctx.fillRect(x, brakeY, segW, brakeBarHeight / 2);
      }
    });

    // Active braking zones Driver B
    ctx.fillStyle = '#f87171';
    pointsB.forEach((pt, i) => {
      if (pt.brake > 10) {
        const x = paddingLeft + (i / (pointsB.length - 1)) * chartWidth;
        const segW = Math.max(2, chartWidth / pointsB.length);
        ctx.fillRect(x, brakeY + brakeBarHeight / 2, segW, brakeBarHeight / 2);
      }
    });

    // 6. Interactive Vertical Scrubber Cursor & Floating HUD
    const validIdx = Math.max(0, Math.min(totalPts - 1, scrubberIndex));
    const cursorX = paddingLeft + (validIdx / (totalPts - 1)) * chartWidth;

    ctx.strokeStyle = isDark ? '#00f0ff' : '#0284c7';
    ctx.lineWidth = 1.5;
    if (isDark) {
      ctx.shadowColor = 'rgba(0, 240, 255, 0.6)';
      ctx.shadowBlur = 8;
    }
    ctx.beginPath();
    ctx.moveTo(cursorX, plot1Top);
    ctx.lineTo(cursorX, plot2Bottom);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const sampleA = pointsA[validIdx] || pointsA[0];
    const sampleB = pointsB[validIdx] || pointsB[0];

    const yA = plot1Bottom - (Math.min(maxSpeed, sampleA.speed_kmh) / maxSpeed) * plot1Height;
    const yB = plot1Bottom - (Math.min(maxSpeed, sampleB.speed_kmh) / maxSpeed) * plot1Height;

    // Circle intersection point A
    ctx.fillStyle = telemetryA.team_color;
    ctx.beginPath();
    ctx.arc(cursorX, yA, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Circle intersection point B
    ctx.fillStyle = telemetryB.team_color;
    ctx.beginPath();
    ctx.arc(cursorX, yB, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Floating Tooltip Badge above cursor
    const isShiftOptimal = sampleA.rpm >= 11400;
    const pillWidth = isProUnlocked && showRpmShiftPoints ? 180 : 140;
    const pillHeight = 22;
    const pillX = Math.max(paddingLeft, Math.min(width - paddingRight - pillWidth, cursorX - pillWidth / 2));
    const pillY = 0;

    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.98)';
    ctx.strokeStyle = isDark ? 'rgba(0, 240, 255, 0.4)' : 'rgba(2, 132, 199, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillWidth, pillHeight, 6);
    ctx.fill();
    ctx.stroke();

    const speedDiff = sampleA.speed_kmh - sampleB.speed_kmh;
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px -apple-system, monospace';
    ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
    if (isProUnlocked && showRpmShiftPoints) {
      ctx.fillText(
        `${sampleA.distance_m}m • Δ${speedDiff >= 0 ? '+' : ''}${speedDiff} • ${sampleA.rpm} RPM ${isShiftOptimal ? '⚡' : ''}`,
        pillX + pillWidth / 2,
        pillY + 14
      );
    } else {
      ctx.fillText(
        `${sampleA.distance_m}m • Δ ${speedDiff >= 0 ? '+' : ''}${speedDiff} km/h`,
        pillX + pillWidth / 2,
        pillY + 14
      );
    }

    ctx.restore();
  }, [telemetryA, telemetryB, scrubberIndex, isDark, isProUnlocked, showDrsZones, showRpmShiftPoints]);

  useEffect(() => {
    let animationFrameId: number;
    const render = () => {
      renderChart();
    };
    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [renderChart]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      renderChart();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [renderChart]);

  const handlePointerInteraction = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const paddingLeft = 44;
    const paddingRight = 14;
    const chartWidth = rect.width - paddingLeft - paddingRight;

    const relativeX = clientX - rect.left - paddingLeft;
    const fraction = Math.max(0, Math.min(1, relativeX / chartWidth));
    const totalPts = Math.max(telemetryA.telemetry.length, telemetryB.telemetry.length);
    const newIdx = Math.round(fraction * (totalPts - 1));

    if (newIdx !== scrubberIndex) {
      onScrub(newIdx);

      const sample = telemetryA.telemetry[newIdx];
      if (sample) {
        const nearCorner = CIRCUIT_CORNERS.findIndex(
          (c) => Math.abs(c.distance - sample.distance_m) < 40
        );
        if (nearCorner !== -1 && nearCorner !== lastHapticCornerRef.current) {
          triggerHaptic('light');
          lastHapticCornerRef.current = nearCorner;
        } else if (nearCorner === -1) {
          lastHapticCornerRef.current = -1;
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-2xl overflow-hidden bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-xl select-none transition-colors duration-200"
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="w-full block cursor-ew-resize"
        onPointerDown={(e) => {
          isDraggingRef.current = true;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          handlePointerInteraction(e.clientX);
        }}
        onPointerMove={(e) => {
          if (isDraggingRef.current) {
            handlePointerInteraction(e.clientX);
          }
        }}
        onPointerUp={(e) => {
          isDraggingRef.current = false;
          try {
            (e.target as HTMLElement).releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }}
        onPointerCancel={() => {
          isDraggingRef.current = false;
        }}
      />
    </div>
  );
};
