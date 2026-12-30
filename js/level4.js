window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Level4 = (function () {
  function create() {
    const SEQ_ORDER = ["octave", "sixth", "third"]; // 1:2 -> 3:5 -> 4:5
    let seqStep = 0;
    let rightUnlocked = false;

    const CYCLE_PHASES = [
      { ratioId: "octave", label: "CYAN (1:2)", color: "#38bdf8" },
      { ratioId: "fifth", label: "RED (2:3)", color: "#f87171" },
      { ratioId: "fourth", label: "AMBER (3:4)", color: "#fbbf24" },
    ];

    // Puzzle Section 1: Left Wing Sequence Gate
    const leftGate = { x: 416, y: 240, w: 18, h: 400, open: false };

    // Puzzle Section 2: Right Wing Fast-Cycling Barrier
    const rightBarrier = {
      x: 842,
      y: 240,
      w: 18,
      h: 400,
      phaseIndex: 0,
      cycleTimer: 0,
      cycleInterval: 2.5,
      openTimer: 0,
      openDuration: 2.8,
    };

    // Interconnected central vault platforms
    const vaultPlatforms = [
      { x: 180, y: 520, w: 210, h: 18 },
      { x: 460, y: 410, w: 360, h: 18 },
      { x: 890, y: 520, w: 210, h: 18 },
      { x: 490, y: 290, w: 300, h: 18 },
      { x: 540, y: 205, w: 200, h: 18 },
    ];

    // Advanced frost fracture obstacles on central platforms
    const advancedFractures = [
      { x: 560, y: 394, w: 68, h: 16 },
      { x: 640, y: 274, w: 64, h: 16 },
    ];

    const goal = { x: 640, y: 155, radius: 26, reached: false };

    function reset() {
      seqStep = 0;
      rightUnlocked = false;
      leftGate.open = false;
      rightBarrier.phaseIndex = 0;
      rightBarrier.cycleTimer = 0;
      rightBarrier.openTimer = 0;
      goal.reached = false;
    }

    function update(dt) {
      if (rightBarrier.openTimer > 0) {
        rightBarrier.openTimer = Math.max(0, rightBarrier.openTimer - dt);
      } else {
        rightBarrier.cycleTimer += dt;
        if (rightBarrier.cycleTimer >= rightBarrier.cycleInterval) {
          rightBarrier.cycleTimer = 0;
          rightBarrier.phaseIndex =
            (rightBarrier.phaseIndex + 1) % CYCLE_PHASES.length;
        }
      }
    }

    function onPluck(matchedRatio) {
      if (!matchedRatio) return;

      if (!leftGate.open) {
        if (matchedRatio.id === SEQ_ORDER[seqStep]) {
          seqStep += 1;
          if (seqStep >= SEQ_ORDER.length) leftGate.open = true;
        } else {
          seqStep = matchedRatio.id === SEQ_ORDER[0] ? 1 : 0;
        }
      }

      const active = CYCLE_PHASES[rightBarrier.phaseIndex];
      if (rightBarrier.openTimer <= 0 && matchedRatio.id === active.ratioId) {
        rightBarrier.openTimer = rightBarrier.openDuration;
        rightUnlocked = true;
      }
    }

    function resolveCollision(playerState) {
      const gates = [];
      if (!leftGate.open) gates.push(leftGate);
      if (rightBarrier.openTimer <= 0) gates.push(rightBarrier);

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
        for (const plat of vaultPlatforms) {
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

    function checkFractureCollision(playerState) {
      for (const f of advancedFractures) {
        const overlapX =
          playerState.x + 4 < f.x + f.w &&
          playerState.x + playerState.width - 4 > f.x;
        const overlapY =
          playerState.y + playerState.height > f.y + 4 &&
          playerState.y < f.y + f.h;
        if (overlapX && overlapY) return true;
      }
      return false;
    }

    function checkGoal(playerState) {
      if (!leftGate.open || !rightUnlocked) return false;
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
      // Final-stage deep vault atmosphere
      ctx.save();
      const aura = ctx.createRadialGradient(
        goal.x,
        goal.y,
        20,
        goal.x,
        goal.y,
        420
      );
      aura.addColorStop(0, "rgba(56, 189, 248, 0.16)");
      aura.addColorStop(1, "rgba(2, 6, 18, 0.45)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Interconnected platforms
      for (const plat of vaultPlatforms) {
        ctx.fillStyle = "#102038";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
      }

      // Advanced frost fracture obstacles
      for (const f of advancedFractures) {
        ctx.save();
        ctx.fillStyle = "#fca5a5";
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 1.5;
        const spikes = 4;
        const sw = f.w / spikes;
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const sx = f.x + i * sw;
          ctx.moveTo(sx, f.y + f.h);
          ctx.lineTo(sx + sw * 0.5, f.y);
          ctx.lineTo(sx + sw, f.y + f.h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Left Sequence Gate
      ctx.save();
      if (leftGate.open) {
        ctx.strokeStyle = "#34d399";
        ctx.globalAlpha = 0.25;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(leftGate.x, leftGate.y, leftGate.w, leftGate.h);
      } else {
        ctx.fillStyle = "#34d399";
        ctx.globalAlpha = 0.72;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 16;
        ctx.fillRect(leftGate.x, leftGate.y, leftGate.w, leftGate.h);
      }
      ctx.restore();

      // Right Cycling Barrier
      const active = CYCLE_PHASES[rightBarrier.phaseIndex];
      ctx.save();
      if (rightBarrier.openTimer > 0) {
        ctx.strokeStyle = active.color;
        ctx.globalAlpha = 0.35;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(
          rightBarrier.x,
          rightBarrier.y,
          rightBarrier.w,
          rightBarrier.h
        );
      } else {
        ctx.fillStyle = active.color;
        ctx.globalAlpha = 0.8;
        ctx.shadowColor = active.color;
        ctx.shadowBlur = 18;
        ctx.fillRect(
          rightBarrier.x,
          rightBarrier.y,
          rightBarrier.w,
          rightBarrier.h
        );
      }
      ctx.restore();

      // Central Cryogenic Core
      const pulse = 0.75 + 0.25 * Math.sin(elapsed * 5);
      ctx.save();
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 30 * pulse;
      ctx.fillStyle = `rgba(186, 230, 253, ${0.9 * pulse})`;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Final Stage HUD
      ctx.save();
      ctx.fillStyle = "rgba(6, 14, 26, 0.85)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(width * 0.5 - 390, 62, 780, 32, 8);
      ctx.fill();
      ctx.stroke();

      const seq = ["1:2", "3:5", "4:5"].map((l, i) =>
        i < seqStep ? `[${l} OK]` : i === seqStep ? `>${l}<` : l
      );
      const msg = leftGate.open
        ? `FINAL STAGE — Ascend to the Central Cryogenic Core! (Right Barrier: ${active.label})`
        : `FINAL STAGE — Unlock Left Gate: ${seq.join(" → ")} | Right Barrier: ${active.label}`;
      ctx.fillStyle = "#e0f7ff";
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, width * 0.5, 83);
      ctx.restore();
    }

    return {
      reset,
      update,
      onPluck,
      resolveCollision,
      checkFractureCollision,
      checkGoal,
      render,
    };
  }

  return { create };
})();
