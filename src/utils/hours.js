// Business hours come in two shapes: seed data uses ranges such as
// { 'Mon-Fri': '9am-5pm', 'Sat, Sun': 'Closed' } and the hours editor saves
// one entry per day, such as { Monday: '09:00 - 17:30' }.
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const dayIndex = (text) => {
  const key = text.trim().slice(0, 3).toLowerCase();
  return DAY_NAMES.findIndex((day) => day.slice(0, 3).toLowerCase() === key);
};

const daysInKey = (key) => {
  const days = [];
  for (const part of key.split(',')) {
    const [start, end] = part.split('-').map(dayIndex);
    if (start === -1 || end === -1) return null;
    if (end === undefined) {
      days.push(start);
    } else {
      for (let day = start; ; day = (day + 1) % 7) {
        days.push(day);
        if (day === end) break;
      }
    }
  }
  return days;
};

// '09:00 - 17:30' becomes '9:00 AM - 5:30 PM'. Times already written as am/pm are left alone.
const formatTime = (value) => {
  const time = String(value);
  if (/[ap]m/i.test(time)) return time;
  return time.replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => {
    const hour = parseInt(h, 10);
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
  });
};

const parse = (hours) => {
  if (!hours) return {};
  if (typeof hours !== 'string') return hours;
  try {
    return JSON.parse(hours) || {};
  } catch {
    return {};
  }
};

// One row per day, Monday first. Falls back to the entries as written when a key isn't a day.
export const weeklyHours = (hours, today = new Date().getDay()) => {
  const entries = Object.entries(parse(hours)).filter(([, time]) => time);
  if (entries.length === 0) return [];

  const byDay = {};
  for (const [key, time] of entries) {
    const days = daysInKey(key);
    if (!days) {
      return entries.map(([label, value]) => ({ label, time: formatTime(value), isToday: false }));
    }
    days.forEach((day) => { byDay[day] = formatTime(time); });
  }

  return [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    label: DAY_NAMES[day],
    time: byDay[day] || 'Not listed',
    isToday: day === today,
  }));
};

// 'Closed today', 'Today: 9am-5pm', or '' when unknown.
export const todayText = (hours) => {
  const today = weeklyHours(hours).find((row) => row.isToday);
  if (!today || today.time === 'Not listed') return '';
  if (/^closed$/i.test(today.time)) return 'Closed today';
  return `Today: ${today.time.replace(/^By /, 'by ')}`;
};
