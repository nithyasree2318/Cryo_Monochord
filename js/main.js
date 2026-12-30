window.addEventListener("DOMContentLoaded", function () {
  const { Config, Canvas, Game } = window.CryoMonochord;

  const display = Canvas.setup(
    "gameCanvas",
    Config.LOGICAL_WIDTH,
    Config.LOGICAL_HEIGHT
  );

  const game = Game.create(display, Config);
  game.start();
});
