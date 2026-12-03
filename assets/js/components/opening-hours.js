const minutesPerDay = 24 * 60;
const minutesPerWeek = 7 * minutesPerDay;
const weekdays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

function parseTime(value) {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(value)) return NaN;
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minute) {
  const time = minute % minutesPerDay;
  const hours = String(Math.floor(time / 60)).padStart(2, '0');
  return `${hours}:${String(time % 60).padStart(2, '0')}`;
}

// Weekly schedule uses Monday at index 0 and [opening, closing] pairs in local time.
export function compileSchedule(schedule) {
  const weekly = [];
  for (const [weekday, hours] of (schedule ?? []).entries()) {
    for (const [open, close] of hours ?? []) {
      const start = parseTime(open);
      const end = parseTime(close);
      if (!Number.isFinite(start) || !Number.isFinite(end) || start === end || start === minutesPerDay) continue;
      const midnight = weekday * minutesPerDay;
      weekly.push([midnight + start, midnight + end + (end < start ? minutesPerDay : 0)]);
    }
  }

  // Include adjacent weeks to merge Sunday night and Monday morning windows.
  const sorted = [-minutesPerWeek, 0, minutesPerWeek]
    .flatMap((offset) => weekly.map(([start, end]) => [start + offset, end + offset]))
    .sort(([left], [right]) => left - right);

  const merged = [];
  for (const [start, end] of sorted) {
    const previous = merged.at(-1);
    if (previous && start <= previous[1]) previous[1] = Math.max(previous[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

export function getOpeningStatus(intervals, local) {
  const now = local.weekday * minutesPerDay + local.hour * 60 + local.minute;
  const open = intervals.find(([start, end]) => start <= now && now < end);
  if (open) {
    if (open[1] - open[0] >= minutesPerWeek) return 'Открыто';
    const remaining = open[1] - now;
    if (remaining <= 30) return `Закрывается через ${remaining} мин.`;
    return `Открыто до ${formatTime(open[1])}`;
  }

  const next = intervals.find(([start]) => start > now);
  if (!next) return 'Закрыто';
  const nextDay = Math.floor(next[0] / minutesPerDay);
  const localDay = Math.floor(now / minutesPerDay);
  const time = formatTime(next[0]);
  if (nextDay === localDay) return `Закрыто · откроется сегодня в ${time}`;
  if (nextDay === localDay + 1) return `Закрыто · откроется завтра в ${time}`;
  return `Закрыто · ${weekdays[nextDay % 7]}, ${time}`;
}
