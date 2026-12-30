window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Environment = (function () {
  function create(width, height, config) {
    const { COLORS, ENVIRONMENT } = config;

    // Frozen rooms / chambers defining the vault layout
    const rooms = [
      { name: "CRYO-POD BAY", x: 40, y: 80, w: 380, h: 560 },
      { name: "RESONANCE CHAMBER", x: 440, y: 80, w: 400, h: 560 },
      { name: "NITROGEN CONDUIT", x: 860, y: 80, w: 380, h: 560 },
    ];

    // Background cryogenic storage pods
    const cryoPods = [
      { x: 95, y: 200, w: 54, h: 130, phase: 0.2 },
      { x: 185, y: 200, w: 54, h: 130, phase: 1.4 },
      { x: 275, y: 200, w: 54, h: 130, phase: 2.6 },
      { x: 930, y: 180, w: 60, h: 145, phase: 0.9 },
      { x: 1030, y: 180, w: 60, h: 145, phase: 2.1 },
      { x: 1130, y: 180, w: 60, h: 145, phase: 3.3 },
    ];

    // Platforms and pathways connecting the frozen rooms
    const platforms = [
      // Main lower vault floor pathway
      { x: 0, y: 640, w: width, h: 80, iced: true, icicles: false },
      // Left room upper & mid platforms
      { x: 60, y: 490, w: 280, h: 22, iced: true, icicles: true },
      { x: 120, y: 350, w: 220, h: 20, iced: true, icicles: true },
      // Connecting pathway: Left -> Center
      { x: 340, y: 430, w: 150, h: 18, iced: true, icicles: true },
      // Center Resonance Chamber platforms
      { x: 470, y: 520, w: 340, h: 22, iced: true, icicles: true },
      { x: 520, y: 250, w: 240, h: 18, iced: true, icicles: true },
      // Connecting pathway: Center -> Right
      { x: 790, y: 430, w: 150, h: 18, iced: true, icicles: true },
      // Right room stepped platforms
      { x: 920, y: 500, w: 280, h: 22, iced: true, icicles: true },
      { x: 960, y: 355, w: 220, h: 20, iced: true, icicles: true },
    ];

    // Atmospheric ice-crystal particles
    const particles = Array.from({ length: ENVIRONMENT.PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.2,
      speedY: 12 + Math.random() * 24,
      speedX: -8 + Math.random() * 16,
      alpha: 0.25 + Math.random() * 0.55,
      twinklePhase: Math.random() * Math.PI * 2,
    }));

    // Drifting cryo-mist bands
    const mistBands = Array.from({ length: ENVIRONMENT.MIST_BANDS }, (_, i) => ({
      y: 540 + i * 32,
      offset: i * 180,
      speed: 14 + i * 5,
      height: 44 + i * 10,
    }));

    function update(dt) {
      for (const p of particles) {
        p.x += p.speedX * dt;
        p.y += p.speedY * dt;
        p.twinklePhase += dt * 2.5;

        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
      }

      for (const m of mistBands) {
        m.offset = (m.offset + m.speed * dt) % width;
      }
    }

    function drawBackgroundArchitecture(ctx, elapsed) {
      // Ribbed vault wall panels
      ctx.fillStyle = COLORS.vaultWall;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = COLORS.vaultRib;
      ctx.lineWidth = 2;
      for (let x = 0; x <= width; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Vertical cryogenic conduit pipes
      const pipePositions = [35, 425, 850, 1240];
      for (const px of pipePositions) {
        ctx.fillStyle = COLORS.pipeSteel;
        ctx.fillRect(px - 10, 0, 20, height);
        ctx.fillStyle = COLORS.pipeHighlight;
        ctx.fillRect(px - 4, 0, 4, height);
      }

      // Frozen room frames & subtle labels
      ctx.save();
      for (const room of rooms) {
        ctx.strokeStyle = "rgba(125, 211, 252, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(room.x, room.y, room.w, room.h);

        ctx.fillStyle = "rgba(127, 166, 194, 0.45)";
        ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(room.name, room.x + 12, room.y + 22);
      }
      ctx.restore();

      // Cryogenic storage pods with pulsing glow
      for (const pod of cryoPods) {
        const pulse = 0.65 + 0.35 * Math.sin(elapsed * 1.8 + pod.phase);

        ctx.save();
        ctx.fillStyle = COLORS.podGlass;
        ctx.strokeStyle = `rgba(125, 211, 252, ${0.35 * pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(pod.x, pod.y, pod.w, pod.h, 12);
        ctx.fill();
        ctx.stroke();

        // Inner cryo core glow
        const coreGrad = ctx.createLinearGradient(
          pod.x,
          pod.y,
          pod.x,
          pod.y + pod.h
        );
        coreGrad.addColorStop(0, "rgba(56, 189, 248, 0.05)");
        coreGrad.addColorStop(0.5, `rgba(168, 240, 255, ${0.28 * pulse})`);
        coreGrad.addColorStop(1, "rgba(56, 189, 248, 0.05)");
        ctx.fillStyle = coreGrad;
        ctx.fillRect(pod.x + 10, pod.y + 12, pod.w - 20, pod.h - 24);
        ctx.restore();
      }
    }

    function drawPlatforms(ctx) {
      for (const plat of platforms) {
        // Steel platform body
        ctx.fillStyle = COLORS.platformBase;
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

        // Frosted ice top layer
        if (plat.iced) {
          ctx.fillStyle = COLORS.platformIce;
          ctx.fillRect(plat.x, plat.y, plat.w, 4);
          ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
          ctx.fillRect(plat.x, plat.y + 4, plat.w, 4);
        }

        // Hanging icicles on undersides
        if (plat.icicles) {
          ctx.fillStyle = COLORS.icicle;
          for (let ix = plat.x + 14; ix < plat.x + plat.w - 14; ix += 28) {
            const icicleH = 8 + ((ix * 7) % 10);
            ctx.beginPath();
            ctx.moveTo(ix - 4, plat.y + plat.h);
            ctx.lineTo(ix + 4, plat.y + plat.h);
            ctx.lineTo(ix, plat.y + plat.h + icicleH);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }

    function drawAtmosphere(ctx) {
      // Drifting cryo-mist
      ctx.save();
      for (const m of mistBands) {
        const grad = ctx.createLinearGradient(0, m.y, 0, m.y + m.height);
        grad.addColorStop(0, "rgba(165, 232, 255, 0)");
        grad.addColorStop(0.5, COLORS.mist);
        grad.addColorStop(1, "rgba(165, 232, 255, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, m.y, width, m.height);
      }
      ctx.restore();

      // Floating ice-crystal particles
      ctx.save();
      for (const p of particles) {
        const twinkle = 0.6 + 0.4 * Math.sin(p.twinklePhase);
        ctx.fillStyle = `rgba(210, 245, 255, ${p.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function render(ctx, elapsed) {
      drawBackgroundArchitecture(ctx, elapsed);
      drawPlatforms(ctx);
      drawAtmosphere(ctx);
    }

    return {
      update,
      render,
      platforms,
      rooms,
    };
  }

  return { create };
})();
