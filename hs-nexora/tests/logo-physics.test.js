import test from 'node:test';
import assert from 'node:assert/strict';
import { createLogoPhysics, sampleLogoPhysics, sampleLogoImpact } from '../src/animation/logoPhysics.js';
const plan = createLogoPhysics({ height: 280, dropDistance: 500 });
const close = (a, b, tolerance = 0.00001) => assert.ok(Math.abs(a - b) < tolerance, `${a} ≠ ${b}`);
test('hero holds for 300ms then accelerates under gravity for 900ms', () => {
  close(sampleLogoPhysics(plan, 0).y, -500); close(sampleLogoPhysics(plan, 0.299).velocity, 0);
  const early = sampleLogoPhysics(plan, 0.5), late = sampleLogoPhysics(plan, 0.9);
  assert.ok(late.velocity > early.velocity * 2); close(plan.impacts[0], 1.2);
  close(sampleLogoPhysics(plan, plan.impacts[0]).y, 0);
});
test('contact springs lose energy and rebound by 14%, 5%, 1.2% of original logo height', () => {
  let lastVelocity = plan.gravity * plan.fall;
  for (const [index, bounce] of plan.bounces.entries()) {
    const peak = sampleLogoPhysics(plan, bounce.start + bounce.peakTime);
    close(-peak.y / plan.height, [0.14, 0.05, 0.012][index]); close(peak.velocity, 0);
    close(bounce.duration, [0.3, 0.22, 0.12][index]);
    assert.ok(bounce.velocity < lastVelocity); lastVelocity = bounce.velocity * Math.exp(-bounce.decay * bounce.duration);
  }
});
test('all contacts are position-continuous, never pass through support', () => {
  for (const contact of plan.impacts) {
    assert.ok(Math.abs(sampleLogoPhysics(plan, contact - 1e-7).y) < 0.001);
    assert.ok(Math.abs(sampleLogoPhysics(plan, contact + 1e-7).y) < 0.001);
  }
  for (let t = plan.impacts[0]; t < plan.settleStart; t += 0.001) assert.ok(sampleLogoPhysics(plan, t).y <= 1e-7);
});
test('impact pulse begins at the collision, with subtle bounded platform compression', () => {
  close(sampleLogoImpact(plan, 1.19999).light, 0); close(sampleLogoImpact(plan, 1.2).light, 1);
  close(sampleLogoImpact(plan, 1.2).rings[0].opacity, 0.32);
  assert.ok(sampleLogoImpact(plan, 1.24).compression > 0);
  for (let t = 0; t < 4; t += 0.005) {
    const impact = sampleLogoImpact(plan, t); assert.ok(impact.light <= 1 && impact.compression <= 1);
    assert.ok(impact.rings.every(ring => ring.opacity <= 0.32));
  }
});
test('350ms damped settle ends at exactly zero, indefinitely', () => {
  close(plan.totalDuration - plan.settleStart, 0.35); close(plan.totalDuration, 2.19);
  for (const t of [plan.totalDuration, 3, 60, 100000]) assert.deepEqual(sampleLogoPhysics(plan, t), { y: 0, velocity: 0, phase: 'settled' });
});
test('motion scales with measured artwork height without changing geometry', () => {
  for (const height of [90, 150, 280, 400]) {
    const p = createLogoPhysics({ height, dropDistance: height * 2 });
    close(-sampleLogoPhysics(p, p.bounces[0].start + p.bounces[0].peakTime).y / height, 0.14);
    close(p.totalDuration, 2.19);
  }
});
