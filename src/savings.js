// Savings rules, kept separate from the screen so they can be tested.
import { dayKey, shiftDay, streak } from "./planner.js";

export const CURRENCIES = { NGN: "Naira ₦", USD: "US dollar $", GBP: "Pound £", EUR: "Euro €", GHS: "Cedi GH₵", KES: "Kenyan shilling" };

export const money = (amount, currency) => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);

const round = (n) => Math.round(n * 100) / 100;

export function parseAmount(text) {
  const n = Number(String(text).replace(/[,\s₦$£€]/g, ""));
  return Number.isFinite(n) && n > 0 ? round(n) : 0;
}

export const total = (entries) => round(entries.reduce((sum, e) => sum + e.amount, 0));
export const percentOf = (saved, target) => target > 0 ? Math.max(0, Math.min(100, Math.floor((saved / target) * 100))) : 0;
export const savingStreak = (entries, today) => streak(entries.filter((e) => e.amount > 0).map((e) => e.date), today);

// Net amount since Monday.
export function thisWeek(entries, today) {
  const [y, m, d] = today.split("-").map(Number);
  const monday = shiftDay(today, -((new Date(y, m - 1, d, 12).getDay() + 6) % 7));
  return total(entries.filter((e) => e.date >= monday && e.date <= today));
}

// Net amount for each of the last `count` months, oldest first.
export function monthly(entries, today, count = 6) {
  const [y, m] = today.split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const key = dayKey(new Date(y, m - count + i, 1, 12)).slice(0, 7);
    return { key, sum: total(entries.filter((e) => e.date.startsWith(key))) };
  });
}

// What still has to be saved per day and week to reach the target date.
export function plan(goal, today) {
  const left = round(Math.max(0, goal.target - total(goal.entries)));
  if (!left || !goal.date) return { left, days: null };
  const days = Math.round((Date.parse(goal.date) - Date.parse(today)) / 864e5);
  if (days <= 0) return { left, days: 0 };
  return { left, days, perDay: Math.ceil(left / days), perWeek: Math.ceil(left / Math.max(1, days / 7)) };
}

export function validGoals(goals) {
  return Array.isArray(goals) && goals.every((g) => g && typeof g.id === "string" && typeof g.name === "string" &&
    Number.isFinite(g.target) && Number.isFinite(g.weekly) && typeof g.date === "string" && Object.hasOwn(CURRENCIES, g.currency) &&
    Array.isArray(g.entries) && g.entries.every((e) => e && typeof e.id === "string" && Number.isFinite(e.amount) && typeof e.date === "string" && typeof e.note === "string"));
}

export function toCsv(entries) {
  const quote = (s) => '"' + s.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  return ["Date,Amount,Note", ...entries.map((e) => e.date + "," + e.amount + "," + quote(e.note))].join("\n");
}
