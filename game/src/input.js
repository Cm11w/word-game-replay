// Input wiring for SOUND & SENSE: one delegated click listener for every [data-action]
// control (tiles, slot tabs, sentence segments and buttons all render as buttons), one
// keyboard listener for the arrow-key and shortcut controls, and a first-gesture hook that
// unlocks WebAudio. Handlers live in main.js; this file only translates events.

export function attachInput(appElement, handlers) {
  appElement.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control || control.disabled) return;
    handlers.onAction(control.dataset.action, control.dataset, control);
  });
  document.addEventListener('keydown', (event) => {
    handlers.onKey(event);
  });
  document.addEventListener('pointerdown', () => handlers.onGesture(), { passive: true });
  document.addEventListener('keydown', () => handlers.onGesture());
}
