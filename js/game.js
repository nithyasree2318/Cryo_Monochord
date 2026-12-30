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
    const hazards = window.CryoMonochord.Hazards.create();
    const level1 = window.CryoMonochord.Level1.create();
    const level2 = window.CryoMonochord.Level2.create();
    const level3 = window.CryoMonochord.Level3.create();
    const level4 = window.CryoMonochord.Level4.create();

    const state = {
      running: false,
      screen: "title",
      currentLevel: 1,
      lastTimestamp: 0,
      elapsed: 0,
      pointerX: width * 0.5,
      pointerY: height * 0.5,
      amplitude: 16,
      feedbackText: "",
      feedbackTimer: 0,
      feedbackColor: "#7dd3fc",
    };

    function showFeedback(text, color) {
      state.feedbackText = text;
      state.feedbackColor = color || "#7dd3fc";
      state.feedbackTimer = 1.6;
    }

    const titleScreen = document.getElementById("title-screen");
    const instructionsScreen = document.getElementById("instructions-screen");
    const exitScreen = document.getElementById("exit-screen");
    const gameoverScreen = document.getElementById("gameover-screen");
    const levelCompleteScreen = document.getElementById("level-complete-screen");
    const levelCompleteTitle = document.getElementById("level-complete-title");
    const victoryScreen = document.getElementById("victory-screen");

    function setScreen(nextScreen) {
      state.screen = nextScreen;
      if (titleScreen) titleScreen.classList.toggle("hidden", nextScreen !== "title");
      if (instructionsScreen) {
        instructionsScreen.classList.toggle("hidden", nextScreen !== "instructions");
      }
      if (exitScreen) exitScreen.classList.toggle("hidden", nextScreen !== "exit");
      if (gameoverScreen) {
        gameoverScreen.classList.toggle("hidden", nextScreen !== "gameover");
      }
      if (levelCompleteScreen) {
        if (nextScreen === "complete") {
          if (levelCompleteTitle) {
            levelCompleteTitle.textContent = `LEVEL ${state.currentLevel} COMPLETE`;
          }
          if (btnNextLevel) {
            btnNextLevel.textContent = `Next Level (Level ${state.currentLevel + 1})`;
          }
        }
        levelCompleteScreen.classList.toggle("hidden", nextScreen !== "complete");
      }
      if (victoryScreen) {
        victoryScreen.classList.toggle("hidden", nextScreen !== "victory");
      }
    }

    function resetGame() {
      player.state.x = 160;
      player.state.y = 580;
      player.state.vx = 0;
      player.state.vy = 0;
      for (const b of barriers.list) {
        b.state = "locked";
        b.timer = 0;
      }
      level1.reset();
      level2.reset();
      level3.reset();
      level4.reset();
    }

    const btnPlay = document.getElementById("btn-play");
    const btnInstructions = document.getElementById("btn-instructions");
    const btnExit = document.getElementById("btn-exit");
    const btnBack = document.getElementById("btn-back");
    const btnReturn = document.getElementById("btn-return");
    const btnRetry = document.getElementById("btn-retry");
    const btnGameoverTitle = document.getElementById("btn-gameover-title");
    const btnPlayAgain = document.getElementById("btn-play-again");
    const btnCompleteTitle = document.getElementById("btn-complete-title");
    const btnNextLevel = document.getElementById("btn-next-level");
    const btnVictoryReplay = document.getElementById("btn-victory-replay");
    const btnVictoryTitle = document.getElementById("btn-victory-title");

    if (btnPlay) {
      btnPlay.addEventListener("click", () => {
        state.currentLevel = 1;
        resetGame();
        setScreen("playing");
      });
    }
    document.querySelectorAll(".level-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = Number(btn.getAttribute("data-level")) || 1;
        state.currentLevel = lvl;
        resetGame();
        setScreen("playing");
      });
    });
    if (btnInstructions) {
      btnInstructions.addEventListener("click", () => setScreen("instructions"));
    }
    if (btnBack) btnBack.addEventListener("click", () => setScreen("title"));
    if (btnReturn) btnReturn.addEventListener("click", () => setScreen("title"));
    if (btnRetry) {
      btnRetry.addEventListener("click", () => {
        resetGame();
        setScreen("playing");
      });
    }
    if (btnGameoverTitle) {
      btnGameoverTitle.addEventListener("click", () => {
        resetGame();
        setScreen("title");
      });
    }
    if (btnPlayAgain) {
      btnPlayAgain.addEventListener("click", () => {
        resetGame();
        setScreen("playing");
      });
    }
    if (btnNextLevel) {
      btnNextLevel.addEventListener("click", () => {
        state.currentLevel = state.currentLevel < 4 ? state.currentLevel + 1 : 1;
        resetGame();
        setScreen("playing");
      });
    }
    if (btnCompleteTitle) {
      btnCompleteTitle.addEventListener("click", () => {
        resetGame();
        setScreen("title");
      });
    }
    if (btnVictoryReplay) {
      btnVictoryReplay.addEventListener("click", () => {
        state.currentLevel = 1;
        resetGame();
        setScreen("playing");
      });
    }
    if (btnVictoryTitle) {
      btnVictoryTitle.addEventListener("click", () => {
        state.currentLevel = 1;
        resetGame();
        setScreen("title");
      });
    }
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
        const matched = monochord.getMatchedRatio();
        if (window.CryoMonochord.Audio) {
          window.CryoMonochord.Audio.playPluck(matched);
        }
        if (matched) {
          showFeedback(`RESONANCE: ${matched.label}!`, matched.color);
        } else {
          showFeedback("UNTUNED — ALIGN BRIDGE TO A TICK", "#94a3b8");
        }
        if (state.currentLevel === 1) {
          barriers.onPluck(matched);
        } else if (state.currentLevel === 2) {
          level2.onPluck(matched);
        } else if (state.currentLevel === 3) {
          level3.onPluck(matched);
        } else {
          level4.onPluck(matched);
        }
      }
    }

    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerdown", handlePointerDown);

    window.addEventListener("keydown", (e) => {
      if (e.code === "Escape") {
        if (state.screen === "playing" || state.screen === "instructions") {
          setScreen("title");
        }
      } else if (e.code === "KeyE" && state.screen === "playing" && state.currentLevel === 3) {
        level3.lockSecondaryBridge(monochord);
      }
    });

    function update(dt) {
      state.elapsed += dt;
      if (state.feedbackTimer > 0) {
        state.feedbackTimer = Math.max(0, state.feedbackTimer - dt);
      }
      environment.update(dt);
      monochord.update(dt);
      barriers.update(dt);
      if (state.screen === "playing") {
        player.update(dt);
        if (state.currentLevel === 1) {
          barriers.resolvePlayerCollision(player.state);
          if (hazards.checkPlayerCollision(player.state)) {
            if (window.CryoMonochord.Audio) window.CryoMonochord.Audio.playFail();
            setScreen("gameover");
          } else if (level1.checkGoal(player.state)) {
            if (window.CryoMonochord.Audio) window.CryoMonochord.Audio.playVictory();
            setScreen("complete");
          }
        } else if (state.currentLevel === 2) {
          level2.update(dt);
          level2.resolveCollision(player.state);
          if (hazards.checkPlayerCollision(player.state)) {
            setScreen("gameover");
          } else if (level2.checkGoal(player.state)) {
            setScreen("complete");
          }
        } else if (state.currentLevel === 3) {
          level3.update(dt);
          level3.resolveCollision(player.state);
          if (
            hazards.checkPlayerCollision(player.state) ||
            level3.checkFractureCollision(player.state)
          ) {
            setScreen("gameover");
          } else if (level3.checkGoal(player.state)) {
            setScreen("complete");
          }
        } else {
          level4.update(dt);
          level4.resolveCollision(player.state);
          if (
            hazards.checkPlayerCollision(player.state) ||
            level4.checkFractureCollision(player.state)
          ) {
            setScreen("gameover");
          } else if (level4.checkGoal(player.state)) {
            if (window.CryoMonochord.Audio) window.CryoMonochord.Audio.playVictory();
            setScreen("victory");
          }
        }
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

      // Render color-coded barriers (Level 1) or Dual-Target Gate & Split Lanes (Level 2)
      if (state.currentLevel === 1) {
        barriers.render(ctx);
      }

      // Render brittle frost fracture hazards
      hazards.render(ctx, state.elapsed, player.state);

      // Render player character
      player.render(ctx);

      // Render the frost-valve monochord system & level-specific elements
      monochord.render(ctx);
      if (state.currentLevel === 1) {
        level1.renderRatioTicks(ctx, 440, 840, height * 0.5);
        level1.renderGoal(ctx, state.elapsed);
        if (state.screen === "playing") {
          level1.renderHUD(ctx, monochord, barriers, width);
        }
      } else if (state.currentLevel === 2) {
        level2.render(ctx, state.elapsed, width);
      } else if (state.currentLevel === 3) {
        level3.render(ctx, state.elapsed, width, height);
      } else {
        level4.render(ctx, state.elapsed, width, height);
      }

      if (state.screen === "playing") {
        // Level number & progress badge
        ctx.save();
        ctx.fillStyle = "rgba(6, 14, 26, 0.8)";
        ctx.strokeStyle = "rgba(125, 211, 252, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(24, 20, 130, 32, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`LEVEL ${state.currentLevel} / 4`, 89, 41);

        // Action feedback toast
        if (state.feedbackTimer > 0 && state.feedbackText) {
          ctx.globalAlpha = Math.min(1, state.feedbackTimer * 1.5);
          ctx.fillStyle = state.feedbackColor;
          ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
          ctx.fillText(state.feedbackText, width * 0.5, height - 52);
        }
        ctx.restore();
      }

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
