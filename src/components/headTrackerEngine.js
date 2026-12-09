/**
 * headTrackerEngine.js
 * ---------------------------------------------------------------------------
 * Zero-lag, zero-ghosting cursor-tracking head renderer.
 *
 * Hard constraints this file honors:
 *  - Never touches <video>. Only draws pre-extracted WebP frames on a 2D
 *    canvas. No `video.currentTime` seeking, no `video.play()`.
 *  - Never applies a CSS/3D transform to anything. The canvas element itself
 *    never rotates, tilts, or gets a perspective; only its PIXEL CONTENT
 *    (which of the 64 pre-rendered frames is currently drawn) changes.
 *  - Draws exactly one frame at 100% opacity per tick. No cross-fading /
 *    alpha blending between frames, which is what causes double-face
 *    ghosting with pre-rendered pose sprites.
 *
 * Usage: const engine = createHeadTrackerEngine(canvas, { framesBaseUrl }));
 *        engine.start(); ... engine.destroy();
 */

const FRAME_COUNT = 64;
const ANGLE_STEP = 360 / FRAME_COUNT; // 5.625 degrees
const RESPONSE_FACTOR = 0.26; // fraction of the angular gap closed per 16.67ms (60fps) reference frame
const DEADZONE_FRACTION = 0.12; // of min(viewport width, height)

// Where the character's eye-line sits within each frame image, as a fraction
// of the frame's own width/height (measured from the source crop/manifest).
const FACE_ANCHOR = { xFrac: 0.459, yFrac: 0.393 };

function shortestAngleLerp(current, target, alpha) {
  let diff = ((target - current + 540) % 360) - 180; // shortest signed delta in (-180, 180]
  let next = current + diff * alpha;
  next = ((next % 360) + 360) % 360;
  return next;
}

function angleToFrameIndex(angleDeg) {
  const normalized = ((angleDeg % 360) + 360) % 360;
  return Math.round(normalized / ANGLE_STEP) % FRAME_COUNT;
}

/**
 * Draw `img` into the canvas using "cover" semantics (fills the canvas,
 * center-cropping overflow) so the component works at any container aspect
 * ratio without ever stretching the character.
 */
function drawCover(ctx, img, canvasW, canvasH) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  const scale = Math.max(canvasW / imgW, canvasH / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const dx = (canvasW - drawW) / 2;
  const dy = (canvasH - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export function createHeadTrackerEngine(canvas, options = {}) {
  const {
    framesBaseUrl = "/frames",
    responseFactor = RESPONSE_FACTOR,
    deadzoneFraction = DEADZONE_FRACTION,
    faceAnchor = FACE_ANCHOR,
    onReady,
  } = options;

  const ctx = canvas.getContext("2d", { alpha: false });

  const frames = new Array(FRAME_COUNT).fill(null);
  let centerImg = null;
  let loadedCount = 0;
  let ready = false;

  const pointer = { x: null, y: null, active: false };
  let currentAngle = 270; // start facing "up" (roughly matches the video's own resting lean before load)
  let inDeadzone = true;
  let rafId = null;
  let lastTime = performance.now();
  let destroyed = false;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function preload() {
    const total = FRAME_COUNT + 1;
    const jobs = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const idx = i;
      jobs.push(
        loadImage(`${framesBaseUrl}/frame_${String(idx).padStart(2, "0")}.webp`).then((img) => {
          frames[idx] = img;
          loadedCount++;
        })
      );
    }
    jobs.push(
      loadImage(`${framesBaseUrl}/center.webp`).then((img) => {
        centerImg = img;
        loadedCount++;
      })
    );
    await Promise.all(jobs);
    if (destroyed) return;
    ready = loadedCount === total;
    if (ready) {
      resize();
      drawFrame(centerImg);
      if (onReady) onReady();
    }
  }

  function faceScreenPosition() {
    const rect = canvas.getBoundingClientRect();
    return {
      x: rect.left + rect.width * faceAnchor.xFrac,
      y: rect.top + rect.height * faceAnchor.yFrac,
    };
  }

  function deadzoneRadiusPx() {
    return Math.min(window.innerWidth, window.innerHeight) * deadzoneFraction;
  }

  function drawFrame(img) {
    if (!img) return;
    const w = canvas.width;
    const h = canvas.height;
    drawCover(ctx, img, w, h);
  }

  function tick(now) {
    if (destroyed) return;
    const dt = Math.min(now - lastTime, 100); // clamp huge gaps (tab switches)
    lastTime = now;

    if (ready && !prefersReducedMotion && pointer.active) {
      const face = faceScreenPosition();
      const dx = pointer.x - face.x;
      const dy = pointer.y - face.y;
      const dist = Math.hypot(dx, dy);

      if (dist < deadzoneRadiusPx()) {
        inDeadzone = true;
        // Angle is intentionally frozen while in the deadzone so re-emerging
        // resumes from the last real angle instead of snapping.
        drawFrame(centerImg);
      } else {
        inDeadzone = false;
        const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const targetNormalized = ((targetAngle % 360) + 360) % 360;
        const framesElapsed = dt / (1000 / 60);
        const alpha = 1 - Math.pow(1 - responseFactor, framesElapsed);
        currentAngle = shortestAngleLerp(currentAngle, targetNormalized, alpha);
        const idx = angleToFrameIndex(currentAngle);
        drawFrame(frames[idx]);
      }
    } else if (ready && (prefersReducedMotion || !pointer.active)) {
      drawFrame(centerImg);
    }

    rafId = requestAnimationFrame(tick);
  }

  function handlePointerMove(e) {
    const point = e.touches ? e.touches[0] : e;
    pointer.x = point.clientX;
    pointer.y = point.clientY;
    pointer.active = true;
  }

  function handlePointerLeave() {
    pointer.active = false;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (ready) {
      drawFrame(inDeadzone ? centerImg : frames[angleToFrameIndex(currentAngle)]);
    }
  }

  let resizeObserver = null;

  function start() {
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    window.addEventListener("touchstart", handlePointerMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("touchend", handlePointerLeave);
    window.addEventListener("resize", resize);

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    }

    preload();
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function destroy() {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("mousemove", handlePointerMove);
    window.removeEventListener("touchmove", handlePointerMove);
    window.removeEventListener("touchstart", handlePointerMove);
    window.removeEventListener("mouseleave", handlePointerLeave);
    window.removeEventListener("touchend", handlePointerLeave);
    window.removeEventListener("resize", resize);
    if (resizeObserver) resizeObserver.disconnect();
  }

  return { start, destroy, resize };
}
