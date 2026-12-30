window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Player = (function () {
  function create(worldWidth, worldHeight, platforms) {
    const player = {
      x: 160,
      y: 580,
      width: 28,
      height: 44,
      vx: 0,
      vy: 0,
      speed: 320,
      accel: 2400,
      friction: 1800,
      jumpForce: -620,
      gravity: 1550,
      onGround: false,
      facing: 1,
    };

    const keys = {
      left: false,
      right: false,
      jump: false,
    };

    function handleKeyDown(e) {
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = true;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = true;
      if (e.code === "KeyW" || e.code === "ArrowUp" || e.code === "Space") {
        keys.jump = true;
      }
    }

    function handleKeyUp(e) {
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = false;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = false;
      if (e.code === "KeyW" || e.code === "ArrowUp" || e.code === "Space") {
        keys.jump = false;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    function update(dt) {
      // Horizontal smooth acceleration & friction
      let moveDir = 0;
      if (keys.left) moveDir -= 1;
      if (keys.right) moveDir += 1;

      if (moveDir !== 0) {
        player.facing = moveDir;
        player.vx += moveDir * player.accel * dt;
        if (Math.abs(player.vx) > player.speed) {
          player.vx = moveDir * player.speed;
        }
      } else {
        const drop = player.friction * dt;
        if (Math.abs(player.vx) <= drop) {
          player.vx = 0;
        } else {
          player.vx -= Math.sign(player.vx) * drop;
        }
      }

      // Jump
      if (keys.jump && player.onGround) {
        player.vy = player.jumpForce;
        player.onGround = false;
      }

      // Gravity
      player.vy += player.gravity * dt;

      // Apply horizontal movement & clamp to vault bounds
      player.x += player.vx * dt;
      if (player.x < 0) {
        player.x = 0;
        player.vx = 0;
      } else if (player.x + player.width > worldWidth) {
        player.x = worldWidth - player.width;
        player.vx = 0;
      }

      // Apply vertical movement & platform landing collision
      const prevBottom = player.y + player.height;
      player.y += player.vy * dt;
      player.onGround = false;

      if (player.vy >= 0) {
        const currBottom = player.y + player.height;
        for (const plat of platforms) {
          const overlapsX =
            player.x + player.width > plat.x + 2 &&
            player.x < plat.x + plat.w - 2;

          if (overlapsX && prevBottom <= plat.y + 6 && currBottom >= plat.y) {
            player.y = plat.y - player.height;
            player.vy = 0;
            player.onGround = true;
            break;
          }
        }
      }

      // Safety floor clamp
      if (player.y + player.height > worldHeight) {
        player.y = worldHeight - player.height;
        player.vy = 0;
        player.onGround = true;
      }
    }

    function render(ctx) {
      ctx.save();

      // Subtle cryo aura
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;

      // Suit body
      ctx.fillStyle = "#1e3a5f";
      ctx.beginPath();
      ctx.roundRect(player.x, player.y + 12, player.width, player.height - 12, 6);
      ctx.fill();

      // Helmet
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.roundRect(player.x + 3, player.y, player.width - 6, 18, 7);
      ctx.fill();

      // Glowing visor
      ctx.fillStyle = "#38bdf8";
      const visorX = player.facing === 1 ? player.x + 12 : player.x + 5;
      ctx.fillRect(visorX, player.y + 5, 11, 6);

      // Suit trim
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(player.x + 4, player.y + 22, player.width - 8, 3);

      ctx.restore();
    }

    return {
      update,
      render,
      state: player,
    };
  }

  return { create };
})();
