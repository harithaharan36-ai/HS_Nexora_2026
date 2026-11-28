// Rigid-body motion in screen-space pixels, with +y pointing down.
// A linear *clock* samples an accelerated trajectory; the logo never moves linearly.
export const LOGO_ENTRANCE = Object.freeze({ pause: 0.3, fall: 0.9, bounceRatios: [0.14, 0.05, 0.012], bounceDurations: [0.3, 0.22, 0.12], settle: 0.35 });
export const clamp01 = value => Math.max(0, Math.min(1, value));
export const smoothstep = value => { const t = clamp01(value); return t * t * (3 - 2 * t); };

export function createLogoPhysics({ height, dropDistance }) {
  const h = Math.max(1, Number(height) || 1);
  const distance = Math.max(h * 1.6, Number(dropDistance) || 0);
  const gravity = 2 * distance / LOGO_ENTRANCE.fall ** 2;
  let contact = LOGO_ENTRANCE.pause + LOGO_ENTRANCE.fall;
  const impacts = [contact];
  const bounces = LOGO_ENTRANCE.bounceRatios.map((ratio, index) => {
    const amplitude = h * ratio;
    // A stiffening, damped contact spring controls each rebound. A half-cycle
    // ends exactly at the support plane; restitution removes energy at contact.
    const duration = LOGO_ENTRANCE.bounceDurations[index];
    const frequency = Math.PI / duration;
    const decay = 0.14 * frequency;
    const peakTime = Math.atan(frequency / decay) / frequency;
    const velocity = amplitude * frequency * Math.exp(decay * peakTime) / Math.sin(frequency * peakTime);
    const bounce = { start: contact, duration, end: contact + duration, amplitude, velocity, frequency, decay, peakTime, phase: `bounce-${index + 1}` };
    contact = bounce.end;
    impacts.push(contact);
    return bounce;
  });
  return {
    height: h, distance, gravity, pause: LOGO_ENTRANCE.pause, fall: LOGO_ENTRANCE.fall,
    impacts, bounces, settleStart: contact, settleDuration: LOGO_ENTRANCE.settle,
    totalDuration: contact + LOGO_ENTRANCE.settle,
    // Last impact keeps only a tenth of the tiny remaining vertical velocity.
    settleVelocity: -bounces.at(-1).velocity * Math.exp(-bounces.at(-1).decay * bounces.at(-1).duration) * 0.1,
    spring: { mass: 1, stiffness: 500, damping: 32 },
  };
}

export function sampleLogoPhysics(plan, seconds) {
  const t = Math.max(0, seconds);
  if (t >= plan.totalDuration) return { y: 0, velocity: 0, phase: 'settled' };
  if (t < plan.pause) return { y: -plan.distance, velocity: 0, phase: 'pause' };
  const fallTime = t - plan.pause;
  if (fallTime < plan.fall) return { y: -plan.distance + 0.5 * plan.gravity * fallTime ** 2, velocity: plan.gravity * fallTime, phase: 'fall' };
  for (const bounce of plan.bounces) {
    if (t < bounce.end) {
      const age = Math.max(0, t - bounce.start);
      const { velocity, frequency, decay } = bounce;
      const envelope = Math.exp(-decay * age);
      return {
        y: -velocity / frequency * envelope * Math.sin(frequency * age),
        velocity: -velocity / frequency * envelope * (frequency * Math.cos(frequency * age) - decay * Math.sin(frequency * age)),
        phase: bounce.phase,
      };
    }
  }
  // Exact under-damped mass/spring/damper solution, x(0)=0, x'(0)=v.
  const age = t - plan.settleStart;
  const { mass, stiffness, damping } = plan.spring;
  const decay = damping / (2 * mass);
  const frequency = Math.sqrt(stiffness / mass - decay ** 2);
  const envelope = Math.exp(-decay * age);
  const amplitude = plan.settleVelocity / frequency;
  return {
    y: amplitude * envelope * Math.sin(frequency * age),
    velocity: amplitude * envelope * (frequency * Math.cos(frequency * age) - decay * Math.sin(frequency * age)),
    phase: 'settling',
  };
}

export function sampleLogoImpact(plan, seconds) {
  // All supporting effects use these actual collision instants, never independent timers.
  const weights = [1, 0.38, 0.14, 0.045];
  let light = 0, compression = 0;
  for (let i = 0; i < plan.impacts.length; i++) {
    const age = seconds - plan.impacts[i];
    if (age < 0 || age > 0.8) continue;
    light += weights[i] * Math.exp(-age / 0.15);
    compression += weights[i] * Math.exp(-age / 0.075) * Math.sin(Math.PI * clamp01(age / 0.12));
  }
  const rings = plan.impacts.slice(0, 3).map((contact, index) => {
    const age = seconds - contact, p = clamp01(age / 0.65);
    return { scale: 0.84 + p * 0.68, opacity: age >= 0 && age < 0.65 ? 0.32 * weights[index] * (1 - p) ** 2 : 0 };
  });
  return { light: Math.min(1, light), compression: Math.max(0, Math.min(1, compression)), rings };
}
