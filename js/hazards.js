window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Hazards = (function () {
  function create() {
    const fractures = [
      {
        id: "fracture-1",
        x: 245,
        y: 622,
        w: 76,
        h: 18,
      },
      {
        id: "fracture-2",
        x: 610,
        y: 622,
        w: 84,
        h: 18,
      },
      {
        id: "fracture-3",
        x: 1015,
        y: 622,
        w: 80,
        h: 18,
      },
    ];

    function checkPlayerCollision(playerState) {
      for (const f of fractures) {
        const overlapX =
          playerState.x + 4 < f.x + f.w &&
          playerState.x + playerState.width - 4 > f.x;
        const overlapY =
          playerState.y + playerState.height > f.y + 4 &&
          playerState.y < f.y + f.h;

        if (overlapX && overlapY) {
          return f;
        }
      }
      return null;
    }

    function render(ctx, elapsed, playerState) {
      for (const f of fractures) {
        const playerCenterX = playerState.x + playerState.width * 0.5;
        const fractureCenterX = f.x + f.w * 0.5;
        const dist = Math.abs(playerCenterX - fractureCenterX);
        const near = dist < 130;
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * (near ? 8 : 4));

        ctx.save();

        // Warning indicator glow strip
        ctx.fillStyle = `rgba(248, 113, 113, ${0.22 * pulse})`;
        ctx.fillRect(f.x - 6, f.y - 10, f.w + 12, f.h + 10);

        // Jagged brittle frost fracture spikes
        ctx.fillStyle = "#fca5a5";
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.5;
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = near ? 14 : 6;

        const spikeCount = 5;
        const spikeW = f.w / spikeCount;
        ctx.beginPath();
        for (let i = 0; i < spikeCount; i++) {
          const sx = f.x + i * spikeW;
          ctx.moveTo(sx, f.y + f.h);
          ctx.lineTo(sx + spikeW * 0.5, f.y);
          ctx.lineTo(sx + spikeW, f.y + f.h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warning indicator label
        ctx.shadowBlur = 0;
        ctx.fillStyle = `rgba(252, 165, 165, ${0.65 + 0.35 * pulse})`;
        ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚠ FROST FRACTURE", fractureCenterX, f.y - 14);

        ctx.restore();
      }
    }

    return {
      checkPlayerCollision,
      render,
      list: fractures,
    };
  }

  return { create };
})();
