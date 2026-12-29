import { expect, test } from "bun:test";
import { histories, modes, schedule, simulatePool } from "../app/concurrency/models";

test("overlapping I/O preserves each request's work and full wait", () => {
  for (const mode of modes) {
    for (const wait of [0, 1, 5, 10]) {
      const { jobs, slots, ticks } = schedule(mode, wait);
      for (const job of jobs) {
        expect(job.trace.filter((state) => state && state !== "Ready")).toEqual([
          "CPU",
          "CPU",
          ...Array(wait).fill("I/O"),
          "CPU",
        ]);
        expect(job.trace[job.end - 1]).toBe("CPU");
      }
      for (let tick = 0; tick < ticks; tick++) {
        const active = slots
          .map((s) => s[tick])
          .filter(Boolean)
          .sort();
        expect(active).toEqual(jobs.filter((j) => j.trace[tick] === "CPU").map((j) => j.name));
      }
    }
  }
  expect(modes.map((m) => schedule(m, 0).ticks)).toEqual([12, 12, 6]);
  expect(modes.map((m) => schedule(m, 5).ticks)).toEqual([32, 14, 10]);
});

test("only overlapping read-modify-write pairs lose an increment", () => {
  const outcomes = Object.fromEntries(
    histories("Load + store").map((path) => [
      path.map((op) => "AB"[op.worker]).join(""),
      path.at(-1)?.value,
    ]),
  );
  expect(outcomes).toEqual({ AABB: 2, ABAB: 1, ABBA: 1, BAAB: 1, BABA: 1, BBAA: 2 });
  for (const method of ["Mutex", "Fetch-add"] as const) {
    expect(histories(method).map((path) => path.at(-1)?.value)).toEqual([2, 2]);
  }
});

test("queue limits trade rejection for waiting, even when workers drain the backlog", () => {
  const noRoom = simulatePool(1, 1, 0);
  expect(noRoom).toMatchObject({ served: 10, rejected: 10, p95: 2 });
  const buffered = simulatePool(1, 1, 10);
  expect(buffered).toMatchObject({ served: 20, rejected: 0, p95: 20 });
  expect(buffered.depth.length - 1).toBe(40);
  expect(simulatePool(4, 8, 0)).toMatchObject({ served: 80, rejected: 0, p95: 2 });
});
