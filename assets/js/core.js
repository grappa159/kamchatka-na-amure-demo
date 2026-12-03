import { cafe } from './config.js';
import { initNavigation } from './components/navigation.js';
import { initAnimations, updateLighting } from './components/animations.js';

const weekdayIndex = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (value) => String(value).padStart(2, '0');

function initClock() {
  const clocks = document.querySelectorAll('[data-clock]');
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: cafe.timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  let timer;
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    const parts = Object.fromEntries(formatter.formatToParts(now).map(({ type, value }) => [type, value]));
    const local = { weekday: weekdayIndex.indexOf(parts.weekday), hour: Number(parts.hour), minute: Number(parts.minute) };
    const time = `${pad(local.hour)}:${pad(local.minute)}`;
    for (const clock of clocks) {
      clock.textContent = time;
      clock.dateTime = time;
      clock.closest('[data-clock-panel]').hidden = false;
    }
    if (cafe.effects.lighting) updateLighting(local.hour);
    document.dispatchEvent(new CustomEvent('cafe:minute', { detail: local }));
    timer = setTimeout(tick, 60_000 - (now.getTime() % 60_000) + 35);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  tick();
}

function initAddressCopy() {
  const { city, street, floor } = cafe.address;
  const address = `${city}, ${street}, ${floor}`;
  const feedback = document.querySelector('[data-copy-feedback]');
  const mobileFeedback = document.querySelector('[data-copy-feedback-mobile]');
  let clearFeedback;

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(clearFeedback);
      const isMobileAction = Boolean(button.closest('.mobile-actions'));
      let message;
      try {
        await navigator.clipboard.writeText(address);
        message = 'Адрес скопирован';
      } catch {
        message = 'Выделите адрес, чтобы скопировать его вручную.';
        if (isMobileAction) {
          const visit = document.querySelector('#visit');
          visit.focus({ preventScroll: true });
          visit.scrollIntoView();
        }
      }
      const output = isMobileAction ? mobileFeedback : feedback;
      feedback.textContent = '';
      mobileFeedback.textContent = '';
      output.textContent = message;
      clearFeedback = setTimeout(() => { output.textContent = ''; }, 4500);
    });
  }
}

async function initOpeningHours() {
  if (!cafe.components.openingHours || !cafe.schedule) return;

  const { compileSchedule, getOpeningStatus } = await import('./components/opening-hours.js');
  const intervals = compileSchedule(cafe.schedule);
  if (!intervals.length) return;
  const panels = document.querySelectorAll('[data-opening-hours]');
  document.addEventListener('cafe:minute', ({ detail }) => {
    const status = getOpeningStatus(intervals, detail);
    for (const panel of panels) {
      panel.querySelector('[data-opening-value]').textContent = status;
      panel.hidden = false;
    }
  });
}

initNavigation();
initAddressCopy();
initAnimations(cafe.effects);
await initOpeningHours();
initClock();
