// Each leaf is two halves with a slightly different tone, folded along the vein.
const LEAVES = [
  { x: 74, y: 96, turn: -38, size: 1.08 },
  { x: 98, y: 116, turn: 8, size: 1 },
  { x: 122, y: 140, turn: 24, size: 0.92 },
  { x: 84, y: 138, turn: -74, size: 1.02 },
];

export default function Leaves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 170" className={className} aria-hidden focusable="false">
      <path d="M110 170c-2-14-8-26-20-40M106 156c4-6 9-10 15-14M92 132c-6-12-12-22-20-32M99 140c0-8 0-16-1-24" fill="none" stroke="#6F4E37" strokeWidth="1.4" />
      {LEAVES.map(({ x, y, turn, size }) => (
        <g key={turn} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
          <path d="M0 0C-17-14-19-42 0-72Z" fill="#7D5B42" />
          <path d="M0 0C17-14 19-42 0-72Z" fill="#94714F" />
          <path d="M0 0V-72M0-18c5-3 9-7 12-12M0-34c5-3 8-7 11-12M0-18c-5-3-9-7-12-12M0-34c-5-3-8-7-11-12" fill="none" stroke="#33261D" strokeOpacity="0.35" strokeWidth="0.8" />
        </g>
      ))}
    </svg>
  );
}
