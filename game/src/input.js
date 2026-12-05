// Starfall Survey — keyboard and mouse. One job: turn raw events into the
// small input state the loop reads, and expose one-shot presses.

export function createInput() {
  return {
    keys: { left: false, right: false, thrust: false, brake: false },
    pressed: new Set(), // keys pressed since the last consume
    click: null, // { x, y } in canvas coordinates, consumed by the loop
  };
}

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'thrust',
  KeyW: 'thrust',
  ArrowDown: 'brake',
  KeyS: 'brake',
};

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    const action = KEYMAP[e.code];
    if (action) {
      input.keys[action] = true;
      e.preventDefault();
    }
    if (!e.repeat) input.pressed.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const action = KEYMAP[e.code];
    if (action) input.keys[action] = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.click = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  });
  window.addEventListener('blur', () => {
    input.keys.left = false;
    input.keys.right = false;
    input.keys.thrust = false;
    input.keys.brake = false;
  });
}

export function consumePress(input, code) {
  if (input.pressed.has(code)) {
    input.pressed.delete(code);
    return true;
  }
  return false;
}

export function consumeClick(input) {
  const click = input.click;
  input.click = null;
  return click;
}

export function endFrame(input) {
  input.pressed.clear();
}
