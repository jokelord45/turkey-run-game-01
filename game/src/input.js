// Keyboard and mouse: jump, double jump, duck/hide, dash, pause, mute, confirm.
// Keys are read as a held set plus one-shot action flags the loop consumes each frame.
export const ACTION_JUMP = 1;
export const ACTION_DASH = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyL']);

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let ducking = false;

  function press(code) {
    if (JUMP_KEYS.has(code)) actions |= ACTION_JUMP;
    else if (DASH_KEYS.has(code)) actions |= ACTION_DASH;
    else if (code === 'Enter' || code === 'NumpadEnter') actions |= ACTION_CONFIRM;
    else if (code === 'KeyP' || code === 'Escape') actions |= ACTION_PAUSE;
    else if (code === 'KeyM') actions |= ACTION_MUTE;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (JUMP_KEYS.has(event.code) || DASH_KEYS.has(event.code) || DUCK_KEYS.has(event.code)) {
      event.preventDefault();
    }
    held.add(event.code);
    ducking = [...DUCK_KEYS].some((key) => held.has(key));
    press(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    ducking = [...DUCK_KEYS].some((key) => held.has(key));
  });
  window.addEventListener('blur', () => {
    held.clear();
    ducking = false;
  });

  // A click (or tap) jumps while running and confirms on the menus, like Space.
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    actions |= event.button === 2 ? ACTION_DASH : ACTION_JUMP | ACTION_CONFIRM;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    // One-shot actions since the last call; reading them clears them.
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    isDucking() {
      return ducking;
    },
  };
}
