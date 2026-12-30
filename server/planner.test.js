import test from "node:test";
import assert from "node:assert/strict";
import { laterTasks, readData, shiftDay, streak, todayTasks, toggleDay } from "../src/planner.js";
import { monthly, parseAmount, plan, thisWeek, toCsv, total } from "../src/savings.js";

test("moves between days across months and years", () => {
  assert.equal(shiftDay("2026-12-31", 1), "2027-01-01");
  assert.equal(shiftDay("2026-03-01", -1), "2026-02-28");
});

test("counts streaks", () => {
  const done = ["2026-12-25", "2026-12-26", "2026-12-27"];
  assert.equal(streak(done, "2026-12-27"), 3);
  assert.equal(streak(done, "2026-12-28"), 3);
  assert.equal(streak(done, "2026-12-29"), 0);
  assert.deepEqual(toggleDay(toggleDay(done, "2026-12-28"), "2026-12-28"), done);
});

test("sorts tasks into today and later", () => {
  const tasks = [
    { id: "1", due: "2026-12-26" }, { id: "2", due: "2026-12-27", doneOn: "2026-12-27" },
    { id: "3", due: "2026-12-28" }, { id: "4", due: "2026-12-20", doneOn: "2026-12-20" }
  ];
  assert.deepEqual(todayTasks(tasks, "2026-12-27").map((t) => t.id), ["1", "2"]);
  assert.deepEqual(laterTasks(tasks, "2026-12-27").map((t) => t.id), ["3"]);
});

test("tracks a savings goal", () => {
  const entries = [
    { id: "a", amount: 1000, date: "2026-11-30", note: "" },
    { id: "b", amount: 500, date: "2026-12-28", note: "=x" },
    { id: "c", amount: -200, date: "2026-12-30", note: "" }
  ];
  assert.equal(parseAmount("₦5,000"), 5000);
  assert.equal(parseAmount("-3"), 0);
  assert.equal(total(entries), 1300);
  assert.equal(thisWeek(entries, "2026-12-30"), 300);
  assert.deepEqual(monthly(entries, "2026-12-30", 2), [{ key: "2026-11", sum: 1000 }, { key: "2026-12", sum: 300 }]);
  assert.deepEqual(plan({ target: 2700, date: "2027-01-13", entries }, "2026-12-30"), { left: 1400, days: 14, perDay: 100, perWeek: 700 });
  assert.ok(toCsv(entries).includes("\"'=x\""));
});

test("keeps old backups and checks savings", () => {
  assert.deepEqual(readData('{"tasks":[],"habits":[],"notes":""}').savings, []);
  assert.equal(readData('{"tasks":[],"habits":[],"notes":"","savings":[{"id":"1"}]}'), null);
});

test("rejects damaged backup files", () => {
  for (const text of ["x", "{}", '{"tasks":[null],"habits":[],"notes":""}']) assert.equal(readData(text), null);
  assert.ok(readData('{"tasks":[],"habits":[],"notes":"hi"}'));
});
