"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Fingerprint, KeyRound, ShieldCheck } from "lucide-react";

const SECURITY_METRICS = [
  {
    icon: Fingerprint,
    label: "RBAC Enforced",
    detail: "Strict role-isolated administrative access",
  },
  {
    icon: KeyRound,
    label: "Session Guard",
    detail: "HttpOnly cookie auth with audit tracking",
  },
  {
    icon: Activity,
    label: "Live Governance",
    detail: "Users, approvals, payouts & telemetry",
  },
];

interface Point3D {
  x: number;
  y: number;
  z: number;
}

function createSphereNodes(count: number, radius: number): Point3D[] {
  const nodes: Point3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    nodes.push({
      x: Math.cos(theta) * r * radius,
      y: y * radius,
      z: Math.sin(theta) * r * radius,
    });
  }
  return nodes;
}

interface AdminCommandStageProps {
  children: React.ReactNode;
}

export function AdminCommandStage({ children }: AdminCommandStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sphereNodes = createSphereNodes(42, 220);
    const ambientStars: Point3D[] = Array.from({ length: 38 }, () => ({
      x: (Math.random() - 0.5) * 1400,
      y: (Math.random() - 0.5) * 900,
      z: Math.random() * 600 - 200,
    }));

    let rotY = 0;
    const rotX = 0.25;
    let mouseNx = 0;
    let mouseNy = 0;
    let smoothMx = 0;
    let smoothMy = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouseNx = (e.clientX / width - 0.5) * 2;
      mouseNy = (e.clientY / height - 0.5) * 2;
    };

    const project = (p: Point3D, cx: number, cy: number, fov: number) => {
      const cosY = Math.cos(rotY + smoothMx * 0.35);
      const sinY = Math.sin(rotY + smoothMx * 0.35);
      const cosX = Math.cos(rotX + smoothMy * 0.22);
      const sinX = Math.sin(rotX + smoothMy * 0.22);

      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const scale = fov / (fov + z2 + 420);
      return {
        x: cx + x1 * scale,
        y: cy + y2 * scale,
        z: z2,
        scale,
      };
    };

    let rafId = 0;
    const render = () => {
      rafId = window.requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        rotY += 0.0032;
      }
      smoothMx += (mouseNx - smoothMx) * 0.05;
      smoothMy += (mouseNy - smoothMy) * 0.05;

      const cx = width * 0.5;
      const cy = height * 0.5;
      const fov = 560;

      // Ambient 3D floating particles
      for (const star of ambientStars) {
        const pr = project(star, cx, cy, fov);
        if (pr.scale <= 0.1) continue;
        const alpha = Math.min(0.45, Math.max(0.08, pr.scale * 0.42));
        ctx.fillStyle = `rgba(195, 211, 154, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, Math.max(1, pr.scale * 2.1), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D Geodesic Neural Globe
      const projected = sphereNodes.map((n) => project(n, cx, cy, fov));

      // Draw orbital energy rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(smoothMx * 0.12);
      ctx.strokeStyle = "rgba(160, 173, 104, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 310, 92, rotY * 0.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(127, 168, 134, 0.12)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 275, 130, -rotY * 0.16 + 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Connect nearby 3D vertices
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j += 1) {
          const b = projected[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 98) {
            const depthFade = ((a.scale + b.scale) * 0.5 - 0.55) * 0.6;
            const alpha = Math.max(0, Math.min(0.26, (1 - d / 98) * depthFade));
            if (alpha <= 0.01) continue;
            ctx.strokeStyle = `rgba(160, 173, 104, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing 3D vertices
      for (const p of projected) {
        const alpha = Math.max(0.12, Math.min(0.75, (p.scale - 0.45) * 0.95));
        const r = Math.max(1.2, p.scale * 3.1);
        ctx.fillStyle = `rgba(195, 211, 154, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <>
      {/* Live 3D Geodesic Canvas Backdrop */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-90"
      />

      {/* 3D Interactive Perspective Console Card */}
      <div
        className="relative z-10 w-full max-w-[1060px]"
        style={{ perspective: "1400px" }}
      >
        <div
          ref={cardRef}
          onMouseMove={handleCardMove}
          onMouseLeave={resetTilt}
          className="relative grid w-full grid-cols-1 overflow-hidden rounded-[26px] border border-[#7FA886]/35 bg-[#121915]/82 shadow-[0_38px_100px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-transform duration-200 ease-out lg:grid-cols-12"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Dynamic Specular Glass Glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 opacity-30 transition-opacity duration-300"
            style={{
              background: `radial-gradient(520px circle at ${tilt.gx}% ${tilt.gy}%, rgba(195, 211, 154, 0.22), transparent 60%)`,
            }}
          />

          {/* Futuristic Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 z-30 h-5 w-5 border-t-2 border-l-2 border-[#A0AD68]/60 rounded-tl-md"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 z-30 h-5 w-5 border-t-2 border-r-2 border-[#A0AD68]/60 rounded-tr-md"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 z-30 h-5 w-5 border-b-2 border-l-2 border-[#A0AD68]/60 rounded-bl-md"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-30 h-5 w-5 border-b-2 border-r-2 border-[#A0AD68]/60 rounded-br-md"
          />

          {/* Left 3D Holographic Security Panel */}
          <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#1A2A20]/95 via-[#121C15]/95 to-[#0B110D]/95 p-8 lg:col-span-5 lg:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#A0AD68]/18 blur-3xl"
            />

            <div className="relative space-y-6">
              {/* 3D Orbital Holographic Shield Core */}
              <div className="relative flex h-24 w-24 items-center justify-center">
                <span className="absolute inset-0 animate-[spin_14s_linear_infinite] rounded-full border border-dashed border-[#A0AD68]/45" />
                <span className="absolute inset-2 animate-[spin_9s_linear_infinite_reverse] rounded-full border border-[#7FA886]/35" />
                <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C3D39A]/40 bg-gradient-to-br from-[#233728] to-[#132018] shadow-[0_0_28px_rgba(160,173,104,0.3)]">
                  <ShieldCheck className="h-7 w-7 text-[#C3D39A]" />
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A0AD68]">
                  Administrative Gateway
                </p>
                <h1 className="text-3xl font-bold leading-tight tracking-tight text-white">
                  CoreCraft Command Console.
                </h1>
                <p className="text-sm leading-relaxed text-[#9CA3AF]">
                  Centralized governance for platform security, instructor onboarding, course approvals, and live telemetry.
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {SECURITY_METRICS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3 rounded-[12px] border border-white/10 bg-white/[0.04] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A0AD68]/45 hover:bg-[#1A281F]/65"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#7FA886]/35 bg-[#1A281F] text-[#C3D39A]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative mt-8 space-y-2 border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-wider text-[#9CA3AF]">
              <div className="flex items-center justify-between">
                <span>Node: CC-ADMIN-01</span>
                <span className="inline-flex items-center gap-1.5 text-[#C3D39A]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#A0AD68]" />
                  Encrypted
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#6B8F71] via-[#A0AD68] to-[#C3D39A]" />
              </div>
            </div>
          </aside>

          {/* Right Form Panel */}
          <section className="relative flex items-center justify-center p-6 sm:p-10 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#A0AD68]/80 to-transparent"
            />
            <div className="w-full max-w-md">{children}</div>
          </section>
        </div>
      </div>
    </>
  );
}
