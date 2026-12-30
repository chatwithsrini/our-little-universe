import confetti from 'canvas-confetti';

let heartShape: confetti.Shape | null | undefined;
function getHeartShape(): confetti.Shape | null {
  if (heartShape !== undefined) return heartShape;
  try {
    heartShape = confetti.shapeFromPath({
      path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
    });
  } catch {
    heartShape = null;
  }
  return heartShape;
}

const COLORS = ['#FF4D88', '#FFD700', '#FFF4E0', '#ff8fb4', '#ffb347'];

export function heartConfetti(opts: { x?: number; y?: number; count?: number; spread?: number; scalar?: number } = {}) {
  const shape = getHeartShape();
  void confetti({
    particleCount: opts.count ?? 90,
    spread: opts.spread ?? 100,
    startVelocity: 38,
    gravity: 0.7,
    ticks: 260,
    scalar: opts.scalar ?? 1.4,
    origin: { x: opts.x ?? 0.5, y: opts.y ?? 0.5 },
    colors: COLORS,
    shapes: shape ? [shape, 'circle'] : ['circle'],
    disableForReducedMotion: true,
  });
}

export function celebrationConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const end = Date.now() + 1600;
  const frame = () => {
    void confetti({
      particleCount: 4,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.75 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    void confetti({
      particleCount: 4,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.75 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  heartConfetti({ y: 0.45, count: 70 });
}

export function goldSparkles(x = 0.5, y = 0.5) {
  void confetti({
    particleCount: 40,
    spread: 360,
    startVelocity: 18,
    gravity: 0.4,
    ticks: 140,
    scalar: 0.7,
    origin: { x, y },
    colors: ['#FFD700', '#FFF4E0', '#ffb347'],
    shapes: ['star'],
    disableForReducedMotion: true,
  });
}
