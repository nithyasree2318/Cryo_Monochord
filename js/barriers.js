window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Barriers = (function () {
  function create() {
    const barriers = [
      {
        id: "cyan-barrier",
        name: "CYAN (1:2)",
        ratioId: "octave",
        color: "#38bdf8",
        x: 416,
        y: 340,
        w: 18,
        h: 150,
        state: "locked", // "locked" | "resonating" | "open"
        timer: 0,
      },
      {
        id: "red-barrier",
        name: "RED (2:3)",
        ratioId: "fifth",
        color: "#f87171",
        x: 842,
        y: 340,
        w: 18,
        h: 150,
        state: "locked",
        timer: 0,
      },
      {
        id: "amber-barrier",
        name: "AMBER (3:4)",
        ratioId: "fourth",
        color: "#fbbf24",
        x: 842,
        y: 510,
        w: 18,
        h: 130,
        state: "locked",
        timer: 0,
      },
    ];

    function onPluck(matchedRatio) {
      if (!matchedRatio) return;
      for (const b of barriers) {
        if (b.state === "locked" && b.ratioId === matchedRatio.id) {
          b.state = "resonating";
          b.timer = 0.45;
        }
      }
    }

    function update(dt) {
      for (const b of barriers) {
        if (b.state === "resonating") {
          b.timer -= dt;
          if (b.timer <= 0) {
            b.state = "open";
            b.timer = 0;
          }
        }
      }
    }

    function resolvePlayerCollision(playerState) {
      for (const b of barriers) {
        if (b.state === "open") continue;

        const overlapX =
          playerState.x < b.x + b.w && playerState.x + playerState.width > b.x;
        const overlapY =
          playerState.y < b.y + b.h && playerState.y + playerState.height > b.y;

        if (overlapX && overlapY) {
          const playerCenterX = playerState.x + playerState.width * 0.5;
          const barrierCenterX = b.x + b.w * 0.5;

          if (playerCenterX < barrierCenterX) {
            playerState.x = b.x - playerState.width;
          } else {
            playerState.x = b.x + b.w;
          }
          playerState.vx = 0;
        }
      }
    }

    function render(ctx) {
      for (const b of barriers) {
        ctx.save();

        if (b.state === "open") {
          // Subtle open frame markers
          ctx.strokeStyle = b.color;
          ctx.globalAlpha = 0.25;
          ctx.setLineDash([4, 6]);
          ctx.strokeRect(b.x, b.y, b.w, b.h);
          ctx.restore();
          continue;
        }

        const isResonating = b.state === "resonating";
        ctx.fillStyle = b.color;
        ctx.globalAlpha = isResonating ? 0.95 : 0.68;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = isResonating ? 28 : 14;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        // Inner energy core
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = isResonating ? 0.85 : 0.35;
        ctx.fillRect(b.x + 6, b.y + 4, b.w - 12, b.h - 8);

        // Label
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = b.color;
        ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(b.name, b.x + b.w * 0.5, b.y - 8);

        ctx.restore();
      }
    }

    return {
      onPluck,
      update,
      resolvePlayerCollision,
      render,
      list: barriers,
    };
  }

  return { create };
})();
