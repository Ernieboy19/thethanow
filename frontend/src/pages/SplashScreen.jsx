// frontend/src/pages/SplashScreen.jsx
import React, { useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SplashScreen.css";

/* ─────────────────────────────────────────────
   Interactive particle network background
   ───────────────────────────────────────────── */
function useParticleCanvas(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animId;
    let mouse = { x: -9999, y: -9999 };
    const PARTICLE_COUNT = 90;
    const CONNECT_DIST = 140;
    const MOUSE_RADIUS = 180;
    const particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Create particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2 + 1,
      });
    }

    function onMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }
    function onMouseLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);

    // Handle touch
    function onTouchMove(e) {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    }
    function onTouchEnd() {
      mouse.x = -9999;
      mouse.y = -9999;
    }
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & draw particles
      for (const p of particles) {
        // Mouse repulsion
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS && dist > 0) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
          p.vx += (dx / dist) * force * 0.4;
          p.vy += (dy / dist) * force * 0.4;
        }

        // Damping
        p.vx *= 0.98;
        p.vy *= 0.98;

        p.x += p.vx;
        p.y += p.vy;

        // Wrap edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(78, 205, 196, 0.7)";
        ctx.fill();
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECT_DIST) {
            const alpha = 1 - dist / CONNECT_DIST;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(78, 205, 196, ${alpha * 0.25})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Mouse glow
      if (mouse.x > 0 && mouse.y > 0) {
        const grad = ctx.createRadialGradient(
          mouse.x, mouse.y, 0,
          mouse.x, mouse.y, MOUSE_RADIUS
        );
        grad.addColorStop(0, "rgba(78, 205, 196, 0.08)");
        grad.addColorStop(1, "rgba(78, 205, 196, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(
          mouse.x - MOUSE_RADIUS,
          mouse.y - MOUSE_RADIUS,
          MOUSE_RADIUS * 2,
          MOUSE_RADIUS * 2
        );
      }

      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, [canvasRef]);
}

/* ─────────────────────────────────────────────
   Splash Screen Component
   ───────────────────────────────────────────── */
export default function SplashScreen() {
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  useParticleCanvas(canvasRef);

  const handleLogoClick = useCallback(() => {
    navigate("/onboarding");
  }, [navigate]);

  return (
    <div className="splash-screen">
      {/* Interactive particle canvas background */}
      <canvas ref={canvasRef} className="splash-canvas" />

      {/* Background image layer with overlay */}
      <div className="splash-bg" aria-hidden="true" />

      {/* Foreground content */}
      <div className="splash-content">
        {/* Logo with 3D float effect */}
        <button
          className="splash-logo-btn"
          onClick={handleLogoClick}
          aria-label="Enter ThethaNow"
          type="button"
        >
          <div className="splash-logo-3d">
            <img
              className="splash-logo-img"
              src="/assets/logo.png"
              alt="ThethaNow logo"
              draggable="false"
            />
          </div>
        </button>

        {/* Tagline */}
        <p className="splash-tagline">
          Talk locally, Understand Globally.
        </p>
      </div>
    </div>
  );
}
