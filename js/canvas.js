window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Canvas = (function () {
  function setup(canvasId, logicalWidth, logicalHeight) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      throw new Error(`Canvas element #${canvasId} not found.`);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D rendering context is not supported in this browser.");
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const aspect = logicalWidth / logicalHeight;

      let displayWidth = window.innerWidth;
      let displayHeight = window.innerHeight;

      if (displayWidth / displayHeight > aspect) {
        displayWidth = displayHeight * aspect;
      } else {
        displayHeight = displayWidth / aspect;
      }

      canvas.style.width = `${Math.floor(displayWidth)}px`;
      canvas.style.height = `${Math.floor(displayHeight)}px`;

      canvas.width = Math.floor(logicalWidth * dpr);
      canvas.height = Math.floor(logicalHeight * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    return {
      canvas,
      ctx,
      width: logicalWidth,
      height: logicalHeight,
      resize,
    };
  }

  return { setup };
})();
