"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function ParticleFluidTrail({
  className = "",
  particleCount = 120,
  colors = ["#4DDCFF", "#7C5CFF", "#B8FF6A"],
  opacity = 0.9,
  disabled = false
}) {
  const scope = useRef(null);
  const canvasRef = useRef(null);

  useGSAP(
    () => {
      if (disabled || typeof window === "undefined") return undefined;

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

      if (prefersReducedMotion) return undefined;

      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d", { alpha: true });

      if (!canvas || !context) return undefined;

      const particles = [];
      const pointer = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        px: window.innerWidth / 2,
        py: window.innerHeight / 2,
        active: false,
        velocity: 0
      };
      const maxParticles = coarsePointer ? Math.floor(particleCount * 0.45) : particleCount;
      let width = 0;
      let height = 0;
      let dpr = 1;
      let frame = 0;

      const hexToRgb = (hex) => {
        const normalized = hex.replace("#", "");
        const value = parseInt(normalized.length === 3
          ? normalized.split("").map((char) => char + char).join("")
          : normalized, 16);

        return {
          r: (value >> 16) & 255,
          g: (value >> 8) & 255,
          b: value & 255
        };
      };

      const rgbColors = colors.map(hexToRgb);

      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const spawnParticle = (x, y, force = 1) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 2.8 + 0.7) * force;
        const color = rgbColors[Math.floor(Math.random() * rgbColors.length)];

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed + (pointer.x - pointer.px) * 0.035,
          vy: Math.sin(angle) * speed + (pointer.y - pointer.py) * 0.035,
          life: 1,
          decay: Math.random() * 0.012 + 0.012,
          size: Math.random() * 8 + 4,
          color
        });

        if (particles.length > maxParticles) {
          particles.splice(0, particles.length - maxParticles);
        }
      };

      const handlePointerMove = (event) => {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.velocity = Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py);
        pointer.active = true;

        const burst = Math.min(6, Math.max(2, Math.floor(pointer.velocity / 18)));
        for (let index = 0; index < burst; index += 1) {
          spawnParticle(pointer.x, pointer.y, Math.min(2.2, pointer.velocity / 40 + 0.8));
        }
      };

      const handlePointerLeave = () => {
        pointer.active = false;
      };

      const render = () => {
        frame += 1;
        context.clearRect(0, 0, width, height);
        context.globalCompositeOperation = "lighter";

        if (!pointer.active && frame % 7 === 0 && !coarsePointer) {
          spawnParticle(pointer.x, pointer.y, 0.45);
        }

        for (let index = particles.length - 1; index >= 0; index -= 1) {
          const particle = particles[index];

          particle.vx *= 0.975;
          particle.vy *= 0.975;
          particle.vy += 0.012;
          particle.x += particle.vx;
          particle.y += particle.vy;
          particle.life -= particle.decay;

          if (particle.life <= 0) {
            particles.splice(index, 1);
            continue;
          }

          const radius = particle.size * particle.life;
          const gradient = context.createRadialGradient(
            particle.x,
            particle.y,
            0,
            particle.x,
            particle.y,
            radius
          );

          gradient.addColorStop(0, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${0.42 * particle.life * opacity})`);
          gradient.addColorStop(0.45, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${0.16 * particle.life * opacity})`);
          gradient.addColorStop(1, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, 0)`);

          context.fillStyle = gradient;
          context.beginPath();
          context.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
          context.fill();
        }
      };

      resize();
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
      gsap.ticker.add(render);

      return () => {
        gsap.ticker.remove(render);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
        particles.length = 0;
        context.clearRect(0, 0, width, height);
      };
    },
    {
      scope,
      dependencies: [disabled, particleCount, opacity, colors.join("|")]
    }
  );

  return (
    <div
      ref={scope}
      className={className}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden"
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block"
        }}
      />
    </div>
  );
}
