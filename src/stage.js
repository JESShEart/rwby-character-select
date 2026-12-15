// Scales the fixed 1920 x 1080 stage to fit the window, letterboxed.
export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

export function fitStage(stage) {
  const resize = () => {
    const scale = Math.min(
      window.innerWidth / STAGE_WIDTH,
      window.innerHeight / STAGE_HEIGHT,
    );
    stage.style.setProperty('--scale', scale);
  };
  window.addEventListener('resize', resize);
  resize();
}
