"use client";

const HEIGHTS = [0.4, 0.75, 1, 0.55, 0.9, 0.5, 0.8, 0.45, 0.7, 0.95, 0.6, 1, 0.5, 0.75, 0.4];

interface Props { active: boolean }

export default function Waveform({ active }: Props) {
  return (
    <div className="flex items-center justify-center gap-0.5 h-9 my-1">
      {HEIGHTS.map((h, i) => (
        <div
          key={i}
          className="waveform-bar"
          style={{
            height: active ? `${h * 32}px` : "4px",
            animationDelay: `${i * 0.08}s`,
            animationPlayState: active ? "running" : "paused",
            transition: "height 0.35s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      ))}
    </div>
  );
}
