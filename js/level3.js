window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Level3 = (function () {
  function create() {
    const CYCLE_PHASES = [
      { ratioId: "octave", label: "CYAN (1:2)", color: "#38bdf8" },
      { ratioId: "fifth", label: "RED (2:3)", color: "#f87171" },
      { ratioId: "fourth", label: "AMBER (3:4)", color: "#fbbf24" },
    ];

    // Secondary movable bridge locked by player (E or Right-Click)
    const secondaryBridge = {
      norm: 0.75,
      matchedId: "fourth",
    };

    // Deep vault platforms
    const deepPlatforms = [
      { x: 460, y: 540, w: 220, h: 18 },
      { x: 700, y: 420, w: 200, h: 18 },
      { x: 930, y: 300, w: 210, h: 18 },
      { x: 1080, y: 200, w: 160, h: 18 },
    ];

    // Dual-bridge gate
    const dualBridgeGate = {
      x: 680,
      y: 260,
      w: 18,
      h: 380,
      open: false,
    };

    // Fast-cycling tri-barrier (2.8s cycle, 2.5s open window)
    const fastBarrier = {
      x: 920,
      y: 160,
      w: 18,
      h: 480,
      phaseIndex: 0,
      cycleTimer: 0,
      cycleInterval: 2.8,
      openTimer: 0,
      openDuration: 2.5,
    };

    const goal = {
      x: 1160,
      y: 155,
      radius: 22,
      reached: false,
    };

    function reset() {
      secondaryBridge.norm = 0.75;
      secondaryBridge.matchedId = "fourth";
      dualBridgeGate.open = false;
      fastBarrier.phaseIndex = 0;
      fastBarrier.cycleTimer = 0;
      fastBarrier.openTimer = 0;
      goal.reached = false;
    }

    function lockSecondaryBridge(monochord) {
      const matched = monochord.getMatchedRatio();
      if (matched) {
        secondaryBridge.matchedId = matched.id;
        secondaryBridge.norm = matched.value;
      }
    }

    function update(dt) {
      if (fastBarrier.openTimer > 0) {
        fastBarrier.openTimer = Math.max(0, fastBarrier.openTimer - dt);
      } else {
        fastBarrier.cycleTimer += dt;
        if (fastBarrier.cycleTimer >= fastBarrier.cycleInterval) {
          fastBarrier.cycleTimer = 0;
          fastBarrier.phaseIndex =
            (fastBarrier.phaseIndex + 1) % CYCLE_PHASES.length;
        }
      }
    }

    function onPluck(matchedRatio) {
      if (!matchedRatio) return;

      // Dual-bridge puzzle: Bridge A = 3:5 (sixth) AND Bridge B = 4:5 (third)
      if (
        (matchedRatio.id === "sixth" && secondaryBridge.matchedId === "third") ||
        (matchedRatio.id === "third" && secondaryBridge.matchedId === "sixth")
      ) {
        dualBridgeGate.open = true;
      }

      const activePhase = CYCLE_PHASES[fastBarrier.phaseIndex];
      if (
        fastBarrier.openTimer <= 0 &&
        matchedRatio.id === activePhase.ratioId
      ) {
        fastBarrier.openTimer = fastBarrier.openDuration;
      }
    }

    function resolveCollision(playerState) {
      const gates = [];
      if (!dualBridgeGate.open) gates.push(dualBridgeGate);
      if (fastBarrier.openTimer <= 0) gates.push(fastBarrier);

      for (const g of gates) {
        const overlapX =
          playerState.x < g.x + g.w && playerState.x + playerState.width > g.x;
        const overlapY =
          playerState.y < g.y + g.h && playerState.y + playerState.height > g.y;
        if (overlapX && overlapY) {
          const pcx = playerState.x + playerState.width * 0.5;
          const gcx = g.x + g.w * 0.5;
          playerState.x = pcx < gcx ? g.x - playerState.width : g.x + g.w;
          playerState.vx = 0;
        }
      }

      if (playerState.vy >= 0) {
        const currBottom = playerState.y + playerState.height;
        const prevBottom = currBottom - playerState.vy * 0.016;
        for (const plat of deepPlatforms) {
          const overlapsX =
            playerState.x + playerState.width > plat.x + 2 &&
            playerState.x < plat.x + plat.w - 2;
          if (overlapsX && prevBottom <= plat.y + 8 && currBottom >= plat.y) {
            playerState.y = plat.y - playerState.height;
            playerState.vy = 0;
            playerState.onGround = true;
            break;
          }
        }
      }
    }

    function checkGoal(playerState) {
      if (goal.reached) return true;
      const px = playerState.x + playerState.width * 0.5;
      const py = playerState.y + playerState.height * 0.5;
      if (Math.hypot(px - goal.x, py - goal.y) <= goal.radius + 18) {
        goal.reached = true;
        return true;
      }
      return false;
    }

    function render(ctx, elapsed, width, height) {
      // Deeper cryogenic vault tint
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 18, 0.35)";
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Deep platforms
      for (const plat of deepPlatforms) {
        ctx.fillStyle = "#12233b";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
      }

      // Secondary Bridge marker on monochord
      const bx = 440 + secondaryBridge.norm * 400;
      const by = height * 0.5;
      ctx.save();
      ctx.fillStyle = "#e879f9";
      ctx.beginPath();
      ctx.moveTo(bx, by + 16);
      ctx.lineTo(bx + 7, by - 8);
      ctx.lineTo(bx - 7, by - 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Dual-bridge gate
      ctx.save();
      if (dualBridgeGate.open) {
        ctx.strokeStyle = "#34d399";
        ctx.globalAlpha = 0.25;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(
          dualBridgeGate.x,
          dualBridgeGate.y,
          dualBridgeGate.w,
          dualBridgeGate.h
        );
      } else {
        ctx.fillStyle = "#34d399";
        ctx.globalAlpha = 0.72;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 16;
        ctx.fillRect(
          dualBridgeGate.x,
          dualBridgeGate.y,
          dualBridgeGate.w,
          dualBridgeGate.h
        );
      }
      ctx.restore();

      // Fast-cycling tri-barrier
      const activePhase = CYCLE_PHASES[fastBarrier.phaseIndex];
      ctx.save();
      if (fastBarrier.openTimer > 0) {
        ctx.strokeStyle = activePhase.color;
        ctx.globalAlpha = 0.35;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(
          fastBarrier.x,
          fastBarrier.y,
          fastBarrier.w,
          fastBarrier.h
        );
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = activePhase.color;
        ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          `OPEN: ${fastBarrier.openTimer.toFixed(1)}s`,
          fastBarrier.x + fastBarrier.w * 0.5,
          fastBarrier.y - 8
        );
      } else {
        ctx.fillStyle = activePhase.color;
        ctx.globalAlpha = 0.8;
        ctx.shadowColor = activePhase.color;
        ctx.shadowBlur = 18;
        ctx.fillRect(
          fastBarrier.x,
          fastBarrier.y,
          fastBarrier.w,
          fastBarrier.h
        );
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.95;
        ctx.font = "700 11px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          `FAST CYCLE: ${activePhase.label}`,
          fastBarrier.x + fastBarrier.w * 0.5,
          fastBarrier.y - 8
        );
      }
      ctx.restore();

      // Deep Cryo Core Goal
      const pulse = 0.7 + 0.3 * Math.sin(elapsed * 5);
      ctx.save();
      ctx.shadowColor = "#e879f9";
      ctx.shadowBlur = 24 * pulse;
      ctx.fillStyle = `rgba(232, 121, 249, ${0.85 * pulse})`;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f5d0fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Level 3 HUD
      ctx.save();
      ctx.fillStyle = "rgba(6, 14, 26, 0.82)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(width * 0.5 - 390, 62, 780, 32, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f7ff";
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      const msg = dualBridgeGate.open
        ? "LEVEL 3 — DEEP VAULT: Time the Fast-Cycling Barrier (2.5s) to reach the Core!"
        : `LEVEL 3 — DUAL BRIDGES: Press [E] to lock Bridge B (${secondaryBridge.matchedId.toUpperCase()}), pair 3:5 + 4:5 & Pluck!`;
      ctx.fillText(msg, width * 0.5, 83);
      ctx.restore();
    }

    return {
      reset,
      lockSecondaryBridge,
      update,
      onPluck,
      resolveCollision,
      checkGoal,
      render,
    };
  }

  return { create };
})();
