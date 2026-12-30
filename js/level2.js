window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Level2 = (function () {
  function create() {
    const dualTargets = {
      sixth: false, // 3:5
      third: false, // 4:5
    };

    // Dual-target gate guarding the split lanes
    const dualGate = {
      x: 842,
      y: 250,
      w: 20,
      h: 390,
      open: false,
    };

    // Split-lane platforms in the Nitrogen Conduit
    const splitPlatforms = [
      { x: 880, y: 290, w: 320, h: 18 }, // Upper Frost Catwalk
      { x: 880, y: 540, w: 320, h: 18 }, // Lower Conduit Lane
    ];

    const goal = {
      x: 1150,
      y: 240,
      radius: 22,
      reached: false,
    };

    function reset() {
      dualTargets.sixth = false;
      dualTargets.third = false;
      dualGate.open = false;
      goal.reached = false;
    }

    function onPluck(matchedRatio) {
      if (!matchedRatio) return;
      if (matchedRatio.id === "sixth") dualTargets.sixth = true;
      if (matchedRatio.id === "third") dualTargets.third = true;
      if (dualTargets.sixth && dualTargets.third) {
        dualGate.open = true;
      }
    }

    function resolveCollision(playerState) {
      // Dual-target gate collision
      if (!dualGate.open) {
        const overlapX =
          playerState.x < dualGate.x + dualGate.w &&
          playerState.x + playerState.width > dualGate.x;
        const overlapY =
          playerState.y < dualGate.y + dualGate.h &&
          playerState.y + playerState.height > dualGate.y;

        if (overlapX && overlapY) {
          const playerCenterX = playerState.x + playerState.width * 0.5;
          const gateCenterX = dualGate.x + dualGate.w * 0.5;
          if (playerCenterX < gateCenterX) {
            playerState.x = dualGate.x - playerState.width;
          } else {
            playerState.x = dualGate.x + dualGate.w;
          }
          playerState.vx = 0;
        }
      }

      // Split-lane platform landing collision
      if (playerState.vy >= 0) {
        const currBottom = playerState.y + playerState.height;
        const prevBottom = currBottom - playerState.vy * 0.016;
        for (const plat of splitPlatforms) {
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

    function render(ctx, elapsed, width) {
      // Split-lane platforms
      for (const plat of splitPlatforms) {
        ctx.fillStyle = "#162a45";
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = "#8be0ff";
        ctx.fillRect(plat.x, plat.y, plat.w, 4);
      }

      // Dual-target gate
      ctx.save();
      if (dualGate.open) {
        ctx.strokeStyle = "#34d399";
        ctx.globalAlpha = 0.25;
        ctx.setLineDash([4, 6]);
        ctx.strokeRect(dualGate.x, dualGate.y, dualGate.w, dualGate.h);
      } else {
        ctx.fillStyle = "#e879f9";
        ctx.globalAlpha = 0.7;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 18;
        ctx.fillRect(dualGate.x, dualGate.y, dualGate.w, dualGate.h);
      }
      ctx.restore();

      // Complex ratio ticks (3:5 and 4:5)
      const startX = 440;
      const length = 400;
      const y = 360;
      const ticks = [
        { norm: 0.6, label: "3:5", color: "#e879f9" },
        { norm: 0.8, label: "4:5", color: "#34d399" },
      ];
      ctx.save();
      ctx.font = "600 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      for (const t of ticks) {
        const tx = startX + t.norm * length;
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, y + 14);
        ctx.lineTo(tx, y + 24);
        ctx.stroke();
        ctx.fillStyle = t.color;
        ctx.fillText(t.label, tx, y + 36);
      }
      ctx.restore();

      // Cryo Core Goal
      const pulse = 0.7 + 0.3 * Math.sin(elapsed * 4);
      ctx.save();
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 22 * pulse;
      ctx.fillStyle = `rgba(52, 211, 153, ${0.85 * pulse})`;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a7f3d0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Level 2 Dual-Target HUD
      ctx.save();
      ctx.fillStyle = "rgba(6, 14, 26, 0.78)";
      ctx.strokeStyle = "rgba(232, 121, 249, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(width * 0.5 - 360, 62, 720, 32, 8);
      ctx.fill();
      ctx.stroke();

      const s1 = dualTargets.sixth ? "3:5 SIXTH: LOCKED" : "3:5 SIXTH (0.60)";
      const s2 = dualTargets.third ? "4:5 THIRD: LOCKED" : "4:5 THIRD (0.80)";
      const msg = dualGate.open
        ? "LEVEL 2 — SPLIT LANES OPEN! Reach the Emerald Cryo Core."
        : `LEVEL 2 — DUAL-TARGET GATE: Pluck [ ${s1} ] & [ ${s2} ]`;
      ctx.fillStyle = "#e0f7ff";
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(msg, width * 0.5, 83);
      ctx.restore();
    }

    return {
      reset,
      onPluck,
      resolveCollision,
      checkGoal,
      render,
    };
  }

  return { create };
})();
