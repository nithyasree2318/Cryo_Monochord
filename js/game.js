window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Game = (function () {
  function create(display, config) {
    const { ctx, width, height, canvas } = display;
    const { COLORS, MAX_DELTA_SECONDS } = config;

    const environment = window.CryoMonochord.Environment.create(
      width,
      height,
      config
    );

    const player = window.CryoMonochord.Player.create(
      width,
      height,
      environment.platforms
    );

    const monochord = window.CryoMonochord.Monochord.create(
      440,
      840,
      height * 0.5
    );

    const barriers = window.CryoMonochord.Barriers.create();

    const state = {
      running: false,
      screen: "title",
      lastTimestamp: 0,
      elapsed: 0,
      pointerX: width * 0.5,
      pointerY: height * 0.5,
      amplitude: 16,
    };

    const titleScreen = document.getElementById("title-screen");
    const instructionsScreen = document.getElementById("instructions-screen");
    const exitScreen = document.getElementById("exit-screen");

    function setScreen(nextScreen) {
      state.screen = nextScreen;
      if (titleScreen) titleScreen.classList.toggle("hidden", nextScreen !== "title");
      if (instructionsScreen) {
        instructionsScreen.classList.toggle("hidden", nextScreen !== "instructions");
      }
      if (exitScreen) exitScreen.classList.toggle("hidden", nextScreen !== "exit");
    }

    const btnPlay = document.getElementById("btn-play");
    const btnInstructions = document.getElementById("btn-instructions");
    const btnExit = document.getElementById("btn-exit");
    const btnBack = document.getElementById("btn-back");
    const btnReturn = document.getElementById("btn-return");

    if (btnPlay) btnPlay.addEventListener("click", () => setScreen("playing"));
    if (btnInstructions) {
      btnInstructions.addEventListener("click", () => setScreen("instructions"));
    }
    if (btnBack) btnBack.addEventListener("click", () => setScreen("title"));
    if (btnReturn) btnReturn.addEventListener("click", () => setScreen("title"));
    if (btnExit) {
      btnExit.addEventListener("click", () => {
        window.close();
        setScreen("exit");
      });
    }

    function handlePointerMove(event) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      state.pointerX = (event.clientX - rect.left) * scaleX;
      state.pointerY = (event.clientY - rect.top) * scaleY;
      if (state.screen === "playing") {
        monochord.setBridgeFromPointer(state.pointerX);
      }
    }

    function handlePointerDown() {
      if (state.screen === "playing") {
        monochord.pluck();
        barriers.onPluck(monochord.getMatchedRatio());
      }
    }

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerdown", handlePointerDown);

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape") {
        if (state.screen === "playing" || state.screen === "instructions") {
          setScreen("title");
        }
      }
    });

    function update(dt) {
      state.elapsed += dt;
      environment.update(dt);
      monochord.update(dt);
      barriers.update(dt);
      if (state.screen === "playing") {
        player.update(dt);
        barriers.resolvePlayerCollision(player.state);
      }
    }

    function render() {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, COLORS.backgroundTop);
      bg.addColorStop(1, COLORS.backgroundBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Render cryogenic storage vault environment
      environment.render(ctx, state.elapsed);

      // Render color-coded barriers
      barriers.render(ctx);

      // Render player character
      player.render(ctx);

      // Render the frost-valve monochord system
      monochord.render(ctx);

      // Title & status overlay
      ctx.fillStyle = COLORS.textPrimary;
      ctx.font = "600 26px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CRYO MONOCHORD", width * 0.5, 48);

      ctx.fillStyle = COLORS.textMuted;
      ctx.font = "14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        "Cryogenic Storage Vault — Click or tap to pluck the resonance string",
        width * 0.5,
        height - 24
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
