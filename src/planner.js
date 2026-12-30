import { validGoals } from "./savings.js";

// Planner data rules, kept separate from the screen so they can be tested.
export const emptyData = () => ({ tasks: [], habits: [], notes: "", savings: [] });

export function dayKey(date = new Date()) {
  const two = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate());
}

export function shiftDay(key, days) {
  const [year, month, day] = key.split("-").map(Number);
  return dayKey(new Date(year, month - 1, day + days, 12));
}

// Days in a row up to today. An unticked today does not break the streak yet.
export function streak(done, today) {
  const days = new Set(done);
  let day = days.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(day)) { count += 1; day = shiftDay(day, -1); }
  return count;
}

export const toggleDay = (done, day) => done.includes(day) ? done.filter((d) => d !== day) : [...done, day];

// Open tasks due today or earlier, plus anything finished today.
export const todayTasks = (tasks, today) => tasks.filter((t) => t.doneOn ? t.doneOn === today : t.due <= today);
export const laterTasks = (tasks, today) => tasks.filter((t) => !t.doneOn && t.due > today).sort((a, b) => a.due.localeCompare(b.due));

export function readData(text) {
  try {
    const data = JSON.parse(text);
    const texts = (...values) => values.every((v) => typeof v === "string");
    if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.habits) || typeof data.notes !== "string") return null;
    if (!data.tasks.every((t) => t && texts(t.id, t.title, t.due))) return null;
    if (!data.habits.every((h) => h && texts(h.id, h.name) && Array.isArray(h.done))) return null;
    // Backups made before savings existed have no savings list.
    const savings = data.savings ?? [];
    if (!validGoals(savings)) return null;
    return { tasks: data.tasks, habits: data.habits, notes: data.notes, savings };
  } catch {
    return null;
  }
}
