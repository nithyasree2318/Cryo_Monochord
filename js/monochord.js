window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Monochord = (function () {
  const TARGET_RATIOS = [
    { id: "octave", label: "1:2 OCTAVE", value: 0.5, color: "#38bdf8" },
    { id: "sixth", label: "3:5 SIXTH", value: 0.6, color: "#e879f9" },
    { id: "fifth", label: "2:3 FIFTH", value: 2 / 3, color: "#f87171" },
    { id: "fourth", label: "3:4 FOURTH", value: 0.75, color: "#fbbf24" },
    { id: "third", label: "4:5 THIRD", value: 0.8, color: "#34d399" },
  ];

  const RATIO_TOLERANCE = 0.025;

  function create(startX, endX, y) {
    const length = endX - startX;

    const state = {
      bridgeNorm: 0.5, // 0.15 .. 0.85
      amplitude: 14,
      elapsed: 0,
      matchedRatio: TARGET_RATIOS[0],
    };

    function findMatchedRatio(norm) {
      for (const ratio of TARGET_RATIOS) {
        if (Math.abs(norm - ratio.value) <= RATIO_TOLERANCE) {
          return ratio;
        }
      }
      return null;
    }

    function setBridgeFromPointer(pointerX) {
      const clamped = Math.max(0.15, Math.min(0.85, (pointerX - startX) / length));
      state.bridgeNorm = clamped;
      state.matchedRatio = findMatchedRatio(clamped);
    }

    function pluck() {
      state.amplitude = 42;
    }

    function update(dt) {
      state.elapsed += dt;
      state.amplitude += (10 - state.amplitude) * Math.min(1, dt * 3.5);
    }

    function drawSegment(ctx, x1, x2, freqMultiplier, color) {
      const segLen = x2 - x1;
      ctx.beginPath();
      for (let x = x1; x <= x2; x += 4) {
        const t = (x - x1) / segLen;
        const envelope = Math.sin(t * Math.PI);
        const wave =
          Math.sin(t * Math.PI * 2 + state.elapsed * 6 * freqMultiplier) *
          state.amplitude *
          envelope;
        const py = y + wave;
        if (x === x1) {
          ctx.moveTo(x, py);
        } else {
          ctx.lineTo(x, py);
        }
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = state.matchedRatio ? 20 : 10;
      ctx.stroke();
    }

    function render(ctx) {
      const bridgeX = startX + state.bridgeNorm * length;
      const activeColor = state.matchedRatio
        ? state.matchedRatio.color
        : "#a8f0ff";

      ctx.save();

      // Anchor posts (frost-valves)
      ctx.fillStyle = "#1b3352";
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2;
      for (const px of [startX, endX]) {
        ctx.beginPath();
        ctx.arc(px, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Left & right vibrating string segments (frequency inversely proportional to length)
      const leftFreq = 0.5 / Math.max(0.15, state.bridgeNorm);
      const rightFreq = 0.5 / Math.max(0.15, 1 - state.bridgeNorm);

      drawSegment(ctx, startX, bridgeX, leftFreq, activeColor);
      drawSegment(ctx, bridgeX, endX, rightFreq, activeColor);

      // Movable frost-valve bridge
      ctx.fillStyle = state.matchedRatio ? activeColor : "#e0f7ff";
      ctx.shadowColor = activeColor;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(bridgeX, y - 16);
      ctx.lineTo(bridgeX + 9, y + 12);
      ctx.lineTo(bridgeX - 9, y + 12);
      ctx.closePath();
      ctx.fill();

      // Ratio HUD readout
      ctx.shadowBlur = 0;
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = activeColor;
      const statusText = state.matchedRatio
        ? `FROST-VALVE LOCKED: ${state.matchedRatio.label}`
        : `BRIDGE RATIO: ${state.bridgeNorm.toFixed(2)} (UNTUNED)`;
      ctx.fillText(statusText, (startX + endX) * 0.5, y - 28);

      ctx.restore();
    }

    return {
      setBridgeFromPointer,
      pluck,
      update,
      render,
      getMatchedRatio: () => state.matchedRatio,
    };
  }

  return { create, TARGET_RATIOS };
})();
