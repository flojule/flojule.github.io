// Plays `video[data-autoplay]` while on or near screen and pauses it otherwise.
// preload="none" in the markup means nothing downloads until a video first plays.
const inRange = new WeakSet<HTMLVideoElement>();
// play() rejects when autoplay is blocked or a pause() overtakes it; the poster stays.
const play = (video: HTMLVideoElement) => video.play().catch(() => {});

const onIntersect: IntersectionObserverCallback = (entries) => {
  for (const { target, isIntersecting } of entries) {
    const video = target as HTMLVideoElement;
    if (isIntersecting) {
      inRange.add(video);
      play(video);
    } else {
      inRange.delete(video);
      video.pause();
    }
  }
};

// Article videos start half a screen early; card thumbnails only once visible.
const figures = new IntersectionObserver(onIntersect, { rootMargin: "50% 0px" });
const cards = new IntersectionObserver(onIntersect);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

for (const video of document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]")) {
  video.muted = true; // Safari only honors muted autoplay via the property
  // Reduced motion: poster only, started by hand.
  if (reducedMotion) {
    video.controls = true;
    continue;
  }
  const isCard = video.hasAttribute("data-no-controls");
  (isCard ? cards : figures).observe(video);
  // A repeat play() once playable makes Chromium buffer a few seconds ahead, not the whole file.
  video.addEventListener("canplay", () => {
    if (inRange.has(video)) play(video);
  });
  if (isCard) continue;
  // Controls show on mouse hover and toggle on tap.
  video.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") video.controls = true;
  });
  video.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") video.controls = false;
  });
  video.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") video.controls = !video.controls;
  });
}
