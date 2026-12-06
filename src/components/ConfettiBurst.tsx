/**
 * 高分/通关时的轻量彩带动画（纯 CSS 驱动，遵守减动效设置）。
 */
const PIECES = [
  { left: '12%', delay: '0ms', color: '#F59E0B', rot: '-18deg' },
  { left: '22%', delay: '60ms', color: '#0D9488', rot: '22deg' },
  { left: '34%', delay: '30ms', color: '#DC3F28', rot: '-28deg' },
  { left: '46%', delay: '90ms', color: '#3B82F6', rot: '16deg' },
  { left: '58%', delay: '20ms', color: '#F59E0B', rot: '-12deg' },
  { left: '68%', delay: '70ms', color: '#10B981', rot: '26deg' },
  { left: '78%', delay: '40ms', color: '#EC4899', rot: '-20deg' },
  { left: '88%', delay: '80ms', color: '#8B5CF6', rot: '14deg' }
];

export function ConfettiBurst({ active, animate }: { active: boolean; animate: boolean }) {
  if (!active || !animate) return null;
  return (
    <div className="confetti-burst" aria-hidden="true">
      {PIECES.map((p, i) => (
        <i
          key={i}
          className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            background: p.color,
            transform: `rotate(${p.rot})`
          }}
        />
      ))}
    </div>
  );
}
