const reducedPortraitMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const portrait of document.querySelectorAll('.developer-portrait')) {
  const frame = portrait.querySelector('.portrait-frame');
  let resetTimer;

  function tilt(x, y) {
    frame.style.setProperty('--yaw', x * 12 + 'deg');
    frame.style.setProperty('--pitch', -y * 9 + 'deg');
    frame.style.setProperty('--light-x', 50 + x * 45 + '%');
    frame.style.setProperty('--light-y', 50 + y * 45 + '%');
  }

  function rest() {
    clearTimeout(resetTimer);
    for (const prop of ['--pitch', '--yaw', '--light-x', '--light-y']) {
      frame.style.removeProperty(prop);
    }
  }

  portrait.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reducedPortraitMotion.matches) return;
    const box = portrait.getBoundingClientRect();
    tilt(2 * (event.clientX - box.left) / box.width - 1,
         2 * (event.clientY - box.top) / box.height - 1);
  });
  portrait.addEventListener('pointerleave', rest);
  portrait.addEventListener('click', () => {
    if (reducedPortraitMotion.matches) return;
    clearTimeout(resetTimer);
    tilt(.95, -.7);
    resetTimer = setTimeout(rest, 800);
  });
  function syncMotion() {
    rest();
    portrait.disabled = reducedPortraitMotion.matches;
  }
  reducedPortraitMotion.addEventListener('change', syncMotion);
  syncMotion();
}
