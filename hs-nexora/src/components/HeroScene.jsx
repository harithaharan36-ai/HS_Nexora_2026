import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { Code2, Palette, PenTool, Gift } from 'lucide-react';
import { createLogoPhysics, sampleLogoPhysics, sampleLogoImpact, smoothstep, clamp01 } from '../animation/logoPhysics';

const creativeTiles = [
  { className: 'tile-code', Icon: Code2 }, { className: 'tile-palette', Icon: Palette },
  { className: 'tile-pen', Icon: PenTool }, { className: 'tile-gift', Icon: Gift },
];

// Each child owns stable MotionValues, updated by the one shared physical clock.
// No React render or DOM measurement is performed for individual animation frames.
function ArrivalTile({ index, className, Icon, clock, planRef, reduced }) {
  const opacity = useMotionValue(reduced ? 1 : 0);
  const y = useMotionValue(reduced ? 0 : 10);
  useEffect(() => {
    const update = t => {
      const complete = reduced || (planRef.current && t >= planRef.current.totalDuration);
      const progress = complete ? 1 : smoothstep((t - (0.16 + index * 0.13)) / 0.62);
      opacity.set(progress); y.set(10 * (1 - progress));
    };
    update(clock.get()); return clock.on('change', update);
  }, [clock, index, opacity, y, planRef, reduced]);
  return <motion.div className="hero-icon-arrival" style={{ opacity, y }} aria-hidden="true"><div className={`float-tile ${className}`}><Icon /></div></motion.div>;
}
function ImpactRing({ index, clock, planRef, reduced }) {
  const scale = useMotionValue(0.84), opacity = useMotionValue(0);
  useEffect(() => {
    const update = t => {
      if (reduced || !planRef.current || t >= planRef.current.totalDuration) { opacity.set(0); return; }
      const ring = sampleLogoImpact(planRef.current, t).rings[index];
      scale.set(ring.scale); opacity.set(ring.opacity);
    };
    update(clock.get()); return clock.on('change', update);
  }, [clock, index, opacity, scale, planRef, reduced]);
  return <motion.i className="hero-impact-ring" style={{ scale, opacity }} aria-hidden="true" />;
}
function ImpactMote({ index, clock, planRef, reduced }) {
  const x = useMotionValue(0), y = useMotionValue(0), opacity = useMotionValue(0);
  useEffect(() => {
    const update = t => {
      const plan = planRef.current;
      if (reduced || !plan || t >= plan.totalDuration) { opacity.set(0); return; }
      const age = t - plan.impacts[0], p = clamp01(age / 0.5);
      const side = index < 4 ? -1 : 1;
      x.set(side * (15 + (index % 4) * 11) * p);
      y.set(-(12 + (index % 3) * 6) * 4 * p * (1 - p));
      opacity.set(age >= 0 && age < 0.5 ? 0.52 * Math.sin(Math.PI * p) * (1 - p) : 0);
    };
    update(clock.get()); return clock.on('change', update);
  }, [clock, index, opacity, x, y, planRef, reduced]);
  return <motion.i className="hero-impact-mote" style={{ x, y, opacity }} aria-hidden="true" />;
}

export default function HeroScene({ ready = true }) {
  const scene = useRef(null), logo = useRef(null), image = useRef(null);
  const planRef = useRef(null), finished = useRef(false), runs = useRef(0), phaseRef = useRef('waiting');
  const reducedPreference = useReducedMotion();
  const reduced = reducedPreference === true || (reducedPreference == null && typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [phase, setPhase] = useState(reduced ? 'reduced' : 'waiting');
  const clock = useMotionValue(0), logoY = useMotionValue(reduced ? 0 : -480), logoOpacity = useMotionValue(reduced ? 1 : 0);
  const orbits = useMotionValue(reduced ? 1 : 0.12), particles = useMotionValue(reduced ? 1 : 0.08), star = useMotionValue(reduced ? 1 : 0.25);
  const platformScale = useMotionValue(1), platformY = useMotionValue(0), impactGlow = useMotionValue(0);

  useEffect(() => {
    let alive = true, playback;
    const setStage = value => { if (alive && phaseRef.current !== value) { phaseRef.current = value; setPhase(value); } };
    const atRest = () => {
      logoY.set(0); logoOpacity.set(1); orbits.set(1); particles.set(1); star.set(1);
      platformScale.set(1); platformY.set(0); impactGlow.set(0);
    };
    if (reduced || finished.current) {
      finished.current = true;
      if (planRef.current) clock.set(planRef.current.totalDuration);
      atRest(); setStage(reduced ? 'reduced' : 'settled');
      return () => { alive = false; };
    }
    if (!ready) return () => { alive = false; };

    const start = async () => {
      // Wait for the existing logo to decode before measuring. No artwork is changed.
      try { await image.current?.decode(); } catch { /* A cached image may already be decoded. */ }
      if (!alive || !scene.current || !logo.current) return;
      if (!planRef.current) {
        const logoBox = logo.current.getBoundingClientRect();
        const heroTop = scene.current.closest('.hero')?.getBoundingClientRect().top ?? scene.current.getBoundingClientRect().top;
        const restingTop = logoBox.top - logoY.get();
        planRef.current = createLogoPhysics({ height: logoBox.height, dropDistance: restingTop - heroTop + logoBox.height + 16 });
        runs.current += 1;
      }
      const plan = planRef.current;
      const writeFrame = t => {
        const body = sampleLogoPhysics(plan, t), impact = sampleLogoImpact(plan, t);
        // Translation only: never scale, squash, rotate or change the image aspect ratio.
        logoY.set(body.y); logoOpacity.set(smoothstep(t / 0.16));
        orbits.set(0.12 + 0.88 * smoothstep((t - 0.18) / 1.0));
        particles.set(0.08 + 0.92 * smoothstep((t - 0.42) / 1.25));
        star.set(0.25 + 0.75 * smoothstep((t - 0.52) / 0.75));
        platformScale.set(1 - 0.018 * impact.compression);
        platformY.set(1.6 * impact.compression);
        impactGlow.set(0.32 * impact.light);
        setStage(body.phase);
      };
      writeFrame(clock.get());
      // The linear value is elapsed physical time, not a linear logo-position tween.
      // Collision and spring positions are evaluated from gravity and the damped ODE.
      playback = animate(clock, plan.totalDuration, {
        duration: Math.max(0, plan.totalDuration - clock.get()), ease: 'linear',
        onUpdate: writeFrame,
        onComplete: () => {
          if (!alive) return;
          finished.current = true; atRest(); setStage('settled');
        },
      });
    };
    start();
    // StrictMode cleanup stops the driver but preserves the clock/plan. Setup resumes
    // from elapsed time instead of replaying; ordinary parent re-renders do nothing.
    return () => { alive = false; playback?.stop(); };
  }, [ready, reduced, clock, logoY, logoOpacity, orbits, particles, star, platformScale, platformY, impactGlow]);

  return <div ref={scene} className="hero-scene hero-physics" data-entrance-state={phase} data-logo-entrances={runs.current} data-entrance-duration={planRef.current?.totalDuration.toFixed(3)} aria-label="Original HS Nexora logo on an illuminated gold platform">
    <div className="scene-glow" />
    <motion.div className="hero-ambient-particles" style={{ opacity: particles }} aria-hidden="true"><div className="particles">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 23 + 11) % 100}%`, animationDelay: `${i * 0.37}s`, animationDuration: `${3 + i % 4}s` }} />)}</div></motion.div>
    <motion.div className="hero-orbit-arrival" style={{ opacity: orbits }} aria-hidden="true"><div className="orbit-ring orbit-one" /><div className="orbit-ring orbit-two" /><div className="orbit-ring orbit-three" /></motion.div>
    <motion.div ref={logo} className="hero-logo" style={{ y: logoY, opacity: logoOpacity }}>
      <img ref={image} src="/brand/lockup.webp" alt="HS Nexora — Ideas to Innovation. Original brand logo" width="1187" height="629" fetchPriority="high" />
    </motion.div>
    <motion.span className="hero-star-arrival" style={{ opacity: star }} aria-hidden="true"><span className="main-star">✦</span><span className="tiny-star">✧</span></motion.span>
    {creativeTiles.map((tile, index) => <ArrivalTile key={tile.className} {...tile} index={index} clock={clock} planRef={planRef} reduced={reduced || finished.current} />)}
    <motion.div className="platform" style={{ scaleY: platformScale, y: platformY }}>
      <div className="platform-top" /><div className="platform-middle" /><div className="platform-bottom" /><span />
      <motion.div className="hero-impact-glow" style={{ opacity: impactGlow }} aria-hidden="true" />
      {[0, 1, 2].map(index => <ImpactRing key={index} index={index} clock={clock} planRef={planRef} reduced={reduced || finished.current} />)}
      {Array.from({ length: 8 }, (_, index) => <ImpactMote key={index} index={index} clock={clock} planRef={planRef} reduced={reduced || finished.current} />)}
    </motion.div>
    <div className="floor-ring floor-one" /><div className="floor-ring floor-two" /><div className="scene-bottom-glow" />
  </div>;
}
