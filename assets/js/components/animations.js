function lightingPeriod(hour) {
  if (hour < 6 || hour >= 21) return 'night';
  if (hour < 12) return 'morning';
  if (hour < 17) return 'day';
  return 'evening';
}

export function updateLighting(hour) {
  document.querySelector('[data-lighting]').dataset.lighting = lightingPeriod(hour);
}

export function initAnimations(effects) {
  const art = document.querySelector('[data-animate]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;

  art.classList.toggle('has-horizon', effects.horizon);
  art.classList.toggle('has-river', effects.river);

  function syncMotion() {
    art.classList.toggle('has-motion', inView && !document.hidden && !motion.matches);
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  });
  observer.observe(art);
  document.addEventListener('visibilitychange', syncMotion);
  motion.addEventListener('change', syncMotion);
}
