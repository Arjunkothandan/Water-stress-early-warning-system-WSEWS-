import { motion } from "framer-motion";
import { getRiskColor } from "@/lib/risk-colors";

const R = 68;
const C = 2 * Math.PI * R;
const ARC_DEG = 240;
const ARC = C * (ARC_DEG / 360);
const ROTATION = 150; // degrees to rotate SVG so arc starts at 8 o'clock

interface GaugeProps {
  score: number;
  category: string;
  size?: number;
  showLabel?: boolean;
}

export function Gauge({ score, category, size = 200, showLabel = true }: GaugeProps) {
  const clamped = Math.min(100, Math.max(0, score));
  const filled = (clamped / 100) * ARC;
  const color = getRiskColor(category);

  const riskBands = [
    { pct: 0.20, color: "hsl(180,80%,40%)" },
    { pct: 0.20, color: "hsl(200,80%,60%)" },
    { pct: 0.20, color: "hsl(40,90%,50%)" },
    { pct: 0.20, color: "hsl(25,90%,50%)" },
    { pct: 0.20, color: "hsl(0,84%,60%)" },
  ];

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        style={{ transform: `rotate(${ROTATION}deg)`, transformOrigin: "center" }}
      >
        {/* Background track */}
        <circle
          cx={100} cy={100} r={R}
          fill="none"
          stroke="hsl(var(--secondary))"
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={`${ARC} ${C - ARC}`}
        />
        {/* Risk band segments (subtle) */}
        {riskBands.map((band, i) => {
          const segArc = ARC * band.pct;
          const offset = -riskBands.slice(0, i).reduce((s, b) => s + ARC * b.pct, 0);
          return (
            <circle
              key={i}
              cx={100} cy={100} r={R}
              fill="none"
              stroke={band.color}
              strokeWidth={3}
              strokeOpacity={0.15}
              strokeDasharray={`${segArc} ${C - segArc}`}
              strokeDashoffset={offset}
            />
          );
        })}
        {/* Animated value arc */}
        <motion.circle
          cx={100} cy={100} r={R}
          fill="none"
          stroke={color}
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={`${ARC} ${C - ARC}`}
          initial={{ strokeDashoffset: ARC }}
          animate={{ strokeDashoffset: ARC - filled }}
          transition={{ duration: 1.6, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
        {/* Needle dot */}
        <motion.circle
          cx={100 + R * Math.cos(((filled / ARC) * ARC_DEG * Math.PI) / 180)}
          cy={100 + R * Math.sin(((filled / ARC) * ARC_DEG * Math.PI) / 180)}
          r={5}
          fill={color}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.4 }}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>

      {/* Center content */}
      <div
        className="absolute flex flex-col items-center justify-center gap-0.5"
        style={{ transform: "rotate(0deg)" }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4, ease: "backOut" }}
          className="text-center"
        >
          <div className="font-bold tabular-nums leading-none" style={{ color, fontSize: size * 0.22 }}>
            {clamped.toFixed(0)}
          </div>
          {showLabel && (
            <>
              <div className="text-muted-foreground uppercase tracking-widest mt-1" style={{ fontSize: size * 0.065 }}>
                {category}
              </div>
              <div className="text-muted-foreground" style={{ fontSize: size * 0.06 }}>
                / 100
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
