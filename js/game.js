window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Game = (function () {
  function create(display, config) {
    const { ctx, width, height, canvas } = display;
    const { COLORS, MAX_DELTA_SECONDS } = config;

    const state = {
      running: false,
      lastTimestamp: 0,
      elapsed: 0,
      pointerX: width * 0.5,
      pointerY: height * 0.5,
      amplitude: 18,
    };

    function handlePointerMove(event) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      state.pointerX = (event.clientX - rect.left) * scaleX;
      state.pointerY = (event.clientY - rect.top) * scaleY;
    }

    function handlePointerDown() {
      state.amplitude = 42;
    }

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerdown", handlePointerDown);

    function update(dt) {
      state.elapsed += dt;
      state.amplitude += (18 - state.amplitude) * Math.min(1, dt * 3);
    }

    function render() {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, COLORS.backgroundTop);
      bg.addColorStop(1, COLORS.backgroundBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Draw the resonant cryo monochord string
      const centerY = height * 0.5;
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= width; x += 8) {
        const normX = x / width;
        const envelope = Math.sin(normX * Math.PI);
        const wave =
          Math.sin(normX * Math.PI * 3 + state.elapsed * 4) *
          state.amplitude *
          envelope;
        const y = centerY + wave;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = COLORS.stringCore;
      ctx.lineWidth = 3;
      ctx.shadowColor = COLORS.stringGlow;
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();

      // Title & status overlay
      ctx.fillStyle = COLORS.textPrimary;
      ctx.font = "600 28px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRYO MONOCHORD", width * 0.5, 64);

      ctx.fillStyle = COLORS.textMuted;
      ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        "Click or tap the canvas to pluck the cryo string",
        width * 0.5,
        height - 40
      );
    }

    function loop(timestamp) {
      if (!state.running) return;

      if (!state.lastTimestamp) {
        state.lastTimestamp = timestamp;
      }

      const rawDt = (timestamp - state.lastTimestamp) / 1000;
      const dt = Math.min(rawDt, MAX_DELTA_SECONDS);
      state.lastTimestamp = timestamp;

      update(dt);
      render();

      window.requestAnimationFrame(loop);
    }

    function start() {
      if (state.running) return;
      state.running = true;
      state.lastTimestamp = 0;
      window.requestAnimationFrame(loop);
    }

    return { start };
  }

  return { create };
})();
