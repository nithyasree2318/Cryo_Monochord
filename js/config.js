window.CryoMonochord = window.CryoMonochord || {};

window.CryoMonochord.Config = {
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DELTA_SECONDS: 0.05,
  COLORS: {
    backgroundTop: "#040811",
    backgroundBottom: "#0a1729",
    vaultWall: "#0d1b2e",
    vaultRib: "#132640",
    pipeSteel: "#1b3352",
    pipeHighlight: "#2c517a",
    podGlass: "rgba(56, 189, 248, 0.16)",
    podGlow: "#38bdf8",
    platformBase: "#162a45",
    platformIce: "#8be0ff",
    platformTrim: "#38bdf8",
    icicle: "rgba(186, 242, 255, 0.72)",
    mist: "rgba(165, 232, 255, 0.08)",
    stringCore: "#a8f0ff",
    stringGlow: "#38bdf8",
    accent: "#7dd3fc",
    textPrimary: "#e0f7ff",
    textMuted: "#7fa6c2",
  },
  ENVIRONMENT: {
    PARTICLE_COUNT: 75,
    MIST_BANDS: 4,
  },
};
