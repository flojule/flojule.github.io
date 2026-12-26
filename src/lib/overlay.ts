// Shared show/hide for the full-screen overlays (PDF viewer, photo lightbox).
// Both are modal <dialog> elements: the browser traps focus, closes on Escape and
// restores focus. CSS locks page scrolling while one is open.

export const isOverlayOpen = (el: Element | null): el is HTMLDialogElement =>
  el instanceof HTMLDialogElement && el.open;

export const openOverlay = (el: HTMLDialogElement) => {
  if (!el.open) el.showModal();
};

export const closeOverlay = (el: HTMLDialogElement) => el.close();
