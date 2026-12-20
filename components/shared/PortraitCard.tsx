"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

interface SpringState {
  value: number;
  velocity: number;
  target: number;
  stiffness: number;
  damping: number;
}

interface PortraitCardProps {
  className?: string;
}

function stepSpring(spring: SpringState, dt: number): boolean {
  const force = spring.stiffness * (spring.target - spring.value);
  const damper = spring.damping * spring.velocity;
  const acceleration = force - damper;
  spring.velocity += acceleration * dt;
  spring.value += spring.velocity * dt;

  const settled = Math.abs(spring.target - spring.value) < 0.01 && Math.abs(spring.velocity) < 0.01;
  if (settled) {
    spring.value = spring.target;
    spring.velocity = 0;
  }
  return !settled;
}

function DragonOrb({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className={`pkmn-energy pkmn-energy-dragon pkmn-energy-${size}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M16.9 5.3c-1.8-.9-4.1-.7-5.8.4-1.3.8-2.3 2-2.6 3.5-.3 1.4.2 2.7 1.2 3.5.8.7 2 .9 3 .5.9-.3 1.4-1.2 1.2-2.1-.2-.8-1-1.3-1.8-1-.6.2-.9.8-.7 1.4.5-.1 1 .2 1.1.7.1.5-.3 1-.9 1.1-.9.2-1.7-.4-1.9-1.3-.3-1.2.4-2.5 1.5-3.1 1.4-.8 3.2-.7 4.4.3 1.3 1 1.9 2.7 1.6 4.3-.4 2-2.1 3.6-4.1 4-2.2.4-4.5-.4-6-2-.8-.9-1.4-2-1.6-3.2-.3 1.9.3 4 1.8 5.4 1.9 1.8 4.8 2.4 7.3 1.6 2.8-.9 4.9-3.4 5.2-6.3.3-2.9-1-5.8-3.5-7.2Z"
          fill="currentColor"
        />
        <path d="M15.8 4.1l2.7-1.1-1.3 2.5-1.4-1.4Z" fill="currentColor" />
      </svg>
    </span>
  );
}

function LightningOrb({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className={`pkmn-energy pkmn-energy-electric pkmn-energy-${size}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M13.8 2.5L5.2 13.4h6.1l-1.1 8.1 8.6-10.9h-6.1l1.1-8.1Z"
          fill="currentColor"
          stroke="rgba(30,20,0,0.45)"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SteelOrb({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span className={`pkmn-energy pkmn-energy-metal pkmn-energy-${size}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.2L19.6 7.6v8.8L12 20.8l-7.6-4.4V7.6L12 3.2Z"
          stroke="currentColor"
          strokeWidth="2.1"
          fill="rgba(255,255,255,0.35)"
        />
        <circle cx="12" cy="12" r="3.1" fill="currentColor" />
      </svg>
    </span>
  );
}

function FlameOrb() {
  return (
    <span className="pkmn-energy pkmn-energy-fire pkmn-energy-sm" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M13.2 2.8c.5 3.6-2.4 5.2-2.4 8.1 0 1.4 1 2.4 2.3 2.4 1.7 0 2.7-1.5 2.5-3.3 2 1.6 3.2 3.8 3.2 6.3 0 3.9-3 6.7-6.8 6.7-3.9 0-6.8-2.9-6.8-6.8 0-3.2 2-5.9 4.5-8.2 1.5-1.4 2.7-3 3.5-5.2Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

function ColorlessOrb() {
  return (
    <span className="pkmn-energy pkmn-energy-colorless pkmn-energy-sm" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.2l2.3 5.5 5.9.5-4.5 3.9 1.4 5.8L12 15.8l-5.1 3.1 1.4-5.8-4.5-3.9 5.9-.5L12 3.2Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export function PortraitCard({ className }: PortraitCardProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const rotorRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const touchOriginRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const [flipped, setFlipped] = useState(false);
  const flippedRef = useRef(false);

  const springsRef = useRef<{
    flipY: SpringState;
    tiltX: SpringState;
    tiltY: SpringState;
    scale: SpringState;
    mx: SpringState;
    my: SpringState;
    foil: SpringState;
  }>({
    flipY: { value: 0, velocity: 0, target: 0, stiffness: 165, damping: 20 },
    tiltX: { value: 0, velocity: 0, target: 0, stiffness: 230, damping: 25 },
    tiltY: { value: 0, velocity: 0, target: 0, stiffness: 230, damping: 25 },
    scale: { value: 1, velocity: 0, target: 1, stiffness: 250, damping: 26 },
    mx: { value: 50, velocity: 0, target: 50, stiffness: 210, damping: 26 },
    my: { value: 50, velocity: 0, target: 50, stiffness: 210, damping: 26 },
    foil: { value: 0, velocity: 0, target: 0, stiffness: 180, damping: 24 },
  });

  const applyVisuals = useCallback(() => {
    const rotor = rotorRef.current;
    if (!rotor) {
      return;
    }

    const s = springsRef.current;
    const dx = (s.mx.value - 50) / 50;
    const dy = (s.my.value - 50) / 50;
    const hyp = Math.min(1, Math.hypot(dx, dy));

    if (reducedMotionRef.current) {
      rotor.style.transform = "";
    } else {
      rotor.style.transform = `rotateX(${s.tiltX.value.toFixed(3)}deg) rotateY(${(
        s.flipY.value + s.tiltY.value
      ).toFixed(3)}deg) scale(${s.scale.value.toFixed(4)})`;
    }

    rotor.style.setProperty("--mx", `${s.mx.value.toFixed(2)}%`);
    rotor.style.setProperty("--my", `${s.my.value.toFixed(2)}%`);
    rotor.style.setProperty("--bg-x", `${(50 + dx * 30).toFixed(2)}%`);
    rotor.style.setProperty("--bg-y", `${(50 + dy * 30).toFixed(2)}%`);
    rotor.style.setProperty("--hyp", hyp.toFixed(3));
    rotor.style.setProperty("--foil-opacity", s.foil.value.toFixed(3));
  }, []);

  const startLoop = useCallback(() => {
    if (reducedMotionRef.current) {
      const s = springsRef.current;
      s.flipY.value = s.flipY.target;
      s.tiltX.value = 0;
      s.tiltY.value = 0;
      s.scale.value = 1;
      s.mx.value = s.mx.target;
      s.my.value = s.my.target;
      s.foil.value = s.foil.target;
      applyVisuals();
      return;
    }

    if (rafRef.current !== null) {
      return;
    }

    lastTimeRef.current = null;

    const frame = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dt = Math.min((now - prev) / 1000, 0.032) || 0.016;

      const s = springsRef.current;
      let active = false;
      active = stepSpring(s.flipY, dt) || active;
      active = stepSpring(s.tiltX, dt) || active;
      active = stepSpring(s.tiltY, dt) || active;
      active = stepSpring(s.scale, dt) || active;
      active = stepSpring(s.mx, dt) || active;
      active = stepSpring(s.my, dt) || active;
      active = stepSpring(s.foil, dt) || active;

      applyVisuals();

      if (active) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
        lastTimeRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [applyVisuals]);

  const setFlippedState = useCallback(
    (next: boolean, impulse?: { mx: number; my: number; tiltX: number; tiltY: number }) => {
      flippedRef.current = next;
      setFlipped(next);

      const s = springsRef.current;
      s.flipY.target = next ? 180 : 0;
      s.scale.target = next ? 1.028 : 1;
      s.foil.target = next ? 1 : 0;

      if (next) {
        s.mx.target = impulse?.mx ?? 36;
        s.my.target = impulse?.my ?? 28;
        s.tiltX.target = impulse?.tiltX ?? 3;
        s.tiltY.target = impulse?.tiltY ?? -4;
      } else {
        s.tiltX.target = 0;
        s.tiltY.target = 0;
        s.mx.target = 50;
        s.my.target = 50;
      }

      startLoop();
    },
    [startLoop],
  );

  const updatePointerTilt = useCallback(
    (clientX: number, clientY: number) => {
      const el = buttonRef.current;
      if (!el) {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }

      const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

      const s = springsRef.current;
      s.mx.target = px * 100;
      s.my.target = py * 100;
      s.tiltX.target = (0.5 - py) * 18;
      s.tiltY.target = (px - 0.5) * 20;
      startLoop();
    },
    [startLoop],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      reducedMotionRef.current = media.matches;
      applyVisuals();
    };
    syncMotion();
    media.addEventListener("change", syncMotion);

    return () => {
      media.removeEventListener("change", syncMotion);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [applyVisuals]);

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") {
      return;
    }
    setFlippedState(true);
    updatePointerTilt(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") {
      if (!flippedRef.current) {
        setFlippedState(true);
      }
      updatePointerTilt(event.clientX, event.clientY);
      return;
    }

    const origin = touchOriginRef.current;
    if (origin) {
      const distance = Math.hypot(event.clientX - origin.x, event.clientY - origin.y);
      if (distance > 10) {
        origin.moved = true;
      }
    }

    if (flippedRef.current) {
      updatePointerTilt(event.clientX, event.clientY);
    }
  };

  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") {
      return;
    }
    setFlippedState(false);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") {
      return;
    }
    touchOriginRef.current = { x: event.clientX, y: event.clientY, moved: false };
    if (flippedRef.current) {
      updatePointerTilt(event.clientX, event.clientY);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") {
      return;
    }
    const origin = touchOriginRef.current;
    touchOriginRef.current = null;

    if (!origin || !origin.moved) {
      const next = !flippedRef.current;
      setFlippedState(
        next,
        next
          ? {
              mx: 34,
              my: 26,
              tiltX: 4,
              tiltY: -5,
            }
          : undefined,
      );
      return;
    }

    if (flippedRef.current) {
      const s = springsRef.current;
      s.tiltX.target = 3;
      s.tiltY.target = -4;
      s.mx.target = 36;
      s.my.target = 28;
      startLoop();
    }
  };

  const handlePointerCancel = () => {
    touchOriginRef.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setFlippedState(!flippedRef.current);
    } else if (event.key === "Escape" && flippedRef.current) {
      setFlippedState(false);
    }
  };

  return (
    <figure className={`portrait-card-figure${className ? ` ${className}` : ""}`}>
      <button
        ref={buttonRef}
        type="button"
        className="portrait-card-trigger"
        data-flipped={flipped ? "true" : "false"}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? "Sathira ex holographic trading card. Activate to flip back to portrait."
            : "Portrait of Sathira Kulathunga. Hover or tap to flip into holographic card."
        }
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
      >
        <div ref={rotorRef} className="portrait-card-rotor">
          <div className="portrait-card-face portrait-card-front">
            <Image
              src="/profile.jpg"
              alt="Portrait of Sathira Kulathunga"
              width={3120}
              height={4160}
              preload
              className="portrait-photo-image"
            />
            <span className="portrait-touch-hint" aria-hidden="true">
              Tap to flip
            </span>
          </div>

          <div className="portrait-card-face portrait-card-back" aria-hidden={!flipped}>
            <div className="pkmn-frame">
              <div className="pkmn-inner">
                <Image
                  src="/assets/sathira-pokemon-art.jpg"
                  alt="Naoki Saito style illustration of Sathira Kulathunga"
                  width={1200}
                  height={1600}
                  className="pkmn-art-image"
                />

                <div className="pkmn-top-scrim" aria-hidden="true" />
                <div className="pkmn-bottom-scrim" aria-hidden="true" />

                <div className="pkmn-header">
                  <div className="pkmn-title-group">
                    <span className="pkmn-stage-badge">BASIC</span>
                    <span className="pkmn-name">Sathira</span>
                    <span className="pkmn-ex">ex</span>
                  </div>
                  <div className="pkmn-hp-group">
                    <span className="pkmn-hp-label">HP</span>
                    <span className="pkmn-hp-value">270</span>
                    <DragonOrb size="md" />
                  </div>
                </div>

                <div className="pkmn-details">
                  <div className="pkmn-ability">
                    <div className="pkmn-ability-head">
                      <span className="pkmn-ability-tag">Ability</span>
                      <span className="pkmn-ability-name">Bitshift</span>
                    </div>
                    <p className="pkmn-move-desc">
                      Once during your turn, shift execution into overdrive: increases speed by 100×
                      and memory usage by 20×.
                    </p>
                  </div>

                  <div className="pkmn-attack">
                    <div className="pkmn-attack-head">
                      <div className="pkmn-attack-cost">
                        <FlameOrb />
                        <LightningOrb size="sm" />
                      </div>
                      <span className="pkmn-attack-name">HPC Overclock</span>
                      <span className="pkmn-attack-dmg">210+</span>
                    </div>
                    <p className="pkmn-move-desc">
                      If your infrastructure is bare-metal controlled, this attack deals 70 more
                      damage at sub-millisecond latency.
                    </p>
                  </div>

                  <div className="pkmn-stats-bar">
                    <div className="pkmn-stat-item">
                      <span className="pkmn-stat-label">weakness</span>
                      <DragonOrb size="sm" />
                      <span className="pkmn-stat-val">×2</span>
                    </div>
                    <div className="pkmn-stat-item">
                      <span className="pkmn-stat-label">resistance</span>
                      <SteelOrb size="sm" />
                      <span className="pkmn-stat-val">-30</span>
                    </div>
                    <div className="pkmn-stat-item">
                      <span className="pkmn-stat-label">retreat</span>
                      <ColorlessOrb />
                    </div>
                  </div>

                  <div className="pkmn-footer">
                    <span>Illus. Sathira · CMB</span>
                    <span className="pkmn-collector">027/027 ★★★</span>
                  </div>
                </div>

                <div className="pkmn-holo-prism" aria-hidden="true" />
                <div className="pkmn-holo-texture" aria-hidden="true" />
                <div className="pkmn-holo-sparkles" aria-hidden="true" />
                <div className="pkmn-holo-glare" aria-hidden="true" />
              </div>
              <div className="pkmn-border-sheen" aria-hidden="true" />
            </div>
          </div>
        </div>
      </button>
    </figure>
  );
}
