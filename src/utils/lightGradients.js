// CSS gradients that behave like light from a small lamp.
// The launch screen's flashlight sets --torch (its height); distances here are in torch heights.
// The beam's lines meet a little below the lens, so it leaves the lens as wide as the lens itself.
const APEX_DEPTH = 0.235;
const APEX = `50% calc(100% + var(--torch) * ${APEX_DEPTH})`;
const HALF_SPAN = 50; // degrees painted on each side of straight up

const bell = (angle, width) => Math.exp(-((angle / width) ** 2) / 2);
const softEdge = (angle, limit, softness) => 1 / (1 + Math.exp((Math.abs(angle) - limit) / softness));

const cone = (rgb, brightness) => {
  const stops = [];
  for (let angle = -HALF_SPAN + 2; angle < HALF_SPAN; angle += 2) {
    stops.push(`rgba(${rgb}, ${brightness(angle).toFixed(3)}) ${angle + HALF_SPAN}deg`);
  }
  return `conic-gradient(from ${-HALF_SPAN}deg at ${APEX}, rgba(${rgb}, 0) 0deg, ${stops.join(', ')}, rgba(${rgb}, 0) ${2 * HALF_SPAN}deg)`;
};

// Light thins out with distance; `reach` is how far it gets before it is clearly dimmer.
const fadeWithDistance = (reach, power, far = 4.2, steps = 14) => {
  const stops = Array.from({ length: steps + 1 }, (_, i) => {
    const distance = far * (i / steps) ** 1.7;
    const alpha = (1 + distance / reach) ** -power * (1 - (distance / far) ** 2);
    return `rgba(0, 0, 0, ${alpha.toFixed(3)}) calc(var(--torch) * ${(distance + APEX_DEPTH).toFixed(3)})`;
  });
  return `radial-gradient(circle at ${APEX}, ${stops.join(', ')})`;
};

const beamLayer = (rgb, brightness, reach, power) => {
  const mask = fadeWithDistance(reach, power);
  return { background: cone(rgb, brightness), WebkitMaskImage: mask, maskImage: mask };
};

// Outer violet spill, brighter middle, and the near-white core just above the lens
export const BEAM_LAYERS = [
  beamLayer('104, 38, 232', (a) => 0.85 * softEdge(a, 25, 2.6) + 0.12 * bell(a, 24), 2.4, 1.5),
  beamLayer('140, 72, 255', (a) => 0.95 * bell(a, 10.5), 1.7, 1.5),
  beamLayer('214, 186, 255', (a) => 0.85 * bell(a, 9) * softEdge(a, 17, 2), 0.3, 1.9),
];

export const softGlow = (shape, rgb, strength, power, steps = 12) => {
  const stops = Array.from({ length: steps + 1 }, (_, i) =>
    `rgba(${rgb}, ${(strength * (1 - i / steps) ** power).toFixed(3)}) ${Math.round((100 * i) / steps)}%`
  );
  return `radial-gradient(${shape}, ${stops.join(', ')})`;
};
