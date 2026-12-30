window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Level1 = (function () {
  function create() {
    const goal = {
      x: 1120,
      y: 295,
      radius: 22,
      reached: false,
    };

    function reset() {
      goal.reached = false;
    }

    function getTutorialPrompt(monochord, barriers) {
      const cyanBarrier = barriers.list[0];
      const redBarrier = barriers.list[1];
      const amberBarrier = barriers.list[2];
      const matched = monochord.getMatchedRatio();

      if (cyanBarrier.state === "locked") {
        if (!matched || matched.id !== "octave") {
          return "LEVEL 1 — STEP 1: Slide the mouse to 0.50 (Cyan tick) to divide the string into a 1:2 Octave.";
        }
        return "LEVEL 1 — STEP 2: 1:2 Octave locked! Left-click to pluck the string and open the Cyan Barrier.";
      }

      if (redBarrier.state === "locked" || amberBarrier.state === "locked") {
        return "LEVEL 1 — STEP 3: Align to 0.67 (Red 2:3) or 0.75 (Amber 3:4) and pluck to open the Nitrogen Conduit.";
      }

      return "LEVEL 1 — FINAL: Jump across the platforms to reach the Cryo Core Beacon!";
    }

    function checkGoal(playerState) {
      if (goal.reached) return true;
      const px = playerState.x + playerState.width * 0.5;
      const py = playerState.y + playerState.height * 0.5;
      const dx = px - goal.x;
      const dy = py - goal.y;
      if (Math.hypot(dx, dy) <= goal.radius + 18) {
        goal.reached = true;
        return true;
      }
      return false;
    }

    function renderRatioTicks(ctx, startX, endX, y) {
      const length = endX - startX;
      const ticks = [
        { norm: 0.5, label: "1:2", color: "#38bdf8" },
        { norm: 2 / 3, label: "2:3", color: "#f87171" },
        { norm: 0.75, label: "3:4", color: "#fbbf24" },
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
    }

    function renderGoal(ctx, elapsed) {
      const pulse = 0.7 + 0.3 * Math.sin(elapsed * 4);
      ctx.save();
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 22 * pulse;
      ctx.fillStyle = `rgba(168, 240, 255, ${0.85 * pulse})`;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = "#e0f7ff";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRYO CORE", goal.x, goal.y - 30);
      ctx.restore();
    }

    function renderHUD(ctx, monochord, barriers, width) {
      const prompt = getTutorialPrompt(monochord, barriers);
      ctx.save();
      ctx.fillStyle = "rgba(6, 14, 26, 0.78)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(width * 0.5 - 360, 62, 720, 32, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f7ff";
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(prompt, width * 0.5, 83);
      ctx.restore();
    }

    return {
      reset,
      checkGoal,
      renderRatioTicks,
      renderGoal,
      renderHUD,
    };
  }

  return { create };
})();
