export const modes = ["Sequential", "Concurrent", "Parallel"] as const;
export type Mode = (typeof modes)[number];

// Each job has two uninterrupted CPU bursts and one independent I/O operation.
// At burst boundaries, dispatch the oldest ready job. Break ties by job ID.
export function schedule(mode: Mode, wait: number) {
  const cores = mode === "Parallel" ? 2 : 1;
  const jobs = Array.from("ABCD", (name, id) => ({
    name,
    id,
    wake: 0,
    left: 2,
    first: true,
    end: 0,
    core: -1,
    trace: [] as string[],
  }));
  const slots = Array.from({ length: cores }, () => [] as string[]);
  let tick = 0;
  while (jobs.some((j) => !j.end)) {
    const admitted = jobs.filter((j) => !j.end).slice(0, mode === "Sequential" ? 1 : jobs.length);
    const ready = admitted
      .filter((j) => j.wake <= tick && j.core < 0)
      .sort((a, b) => a.wake - b.wake || a.id - b.id);
    slots.forEach((row, core) => {
      const job = jobs.find((j) => j.core === core) ?? ready.shift();
      if (job) job.core = core;
      row.push(job?.name ?? "");
    });
    for (const j of jobs) {
      if (j.core < 0) {
        j.trace.push(!admitted.includes(j) ? "" : j.wake > tick ? "I/O" : "Ready");
        continue;
      }
      j.trace.push("CPU");
      if (--j.left) continue;
      j.core = -1;
      if (j.first) {
        j.first = false;
        j.wake = tick + 1 + wait;
        j.left = 1;
      } else j.end = tick + 1;
    }
    tick++;
  }
  return { jobs, slots, ticks: tick, utilization: 12 / (cores * tick) };
}

export const strategies = ["Load + store", "Mutex", "Fetch-add"] as const;
export type Strategy = (typeof strategies)[number];
export type Update = { worker: number; action: string; value: number };

// Enumerate the legal histories, preserving program order within each thread.
// Sequential consistency and one increment per worker keep this state space tiny.
export function histories(strategy: Strategy) {
  const all: Update[][] = [];
  function visit(history: Update[], registers: (number | null)[], counter: number) {
    if (registers.every((v) => v === -1)) {
      all.push(history);
      return;
    }
    registers.forEach((local, worker) => {
      if (local === -1) return;
      const atomic = strategy === "Fetch-add";
      const read = !atomic && local === null;
      if (strategy === "Mutex" && read && registers.some((v) => v !== null && v >= 0)) return;
      const next = [...registers];
      next[worker] = read ? counter : -1;
      const value = read ? counter : (local ?? counter) + 1;
      const action = atomic ? "add 1" : read ? "read " + counter : "write " + value;
      visit([...history, { worker, action, value }], next, value);
    });
  }
  visit([], [null, null], 0);
  return all;
}

// Twenty ticks of arrivals followed by a full drain. Each job takes two ticks.
// Capacity limits the waiting room, independently of the worker pool.
export function simulatePool(rate: number, workers: number, capacity: number) {
  const queue: number[] = [],
    running: number[] = [],
    latency: number[] = [];
  const depth: number[] = [];
  let rejected = 0;
  for (let tick = 0; tick < 20 || queue.length || running.length; tick++) {
    while (running[0] === tick) running.shift();
    if (tick < 20) for (let i = 0; i < rate; i++) queue.push(tick);
    while (running.length < workers && queue.length) {
      running.push(tick + 2);
      latency.push(tick + 2 - queue.shift()!);
    }
    if (queue.length > capacity) {
      rejected += queue.length - capacity;
      queue.length = capacity;
    }
    depth.push(queue.length);
  }
  latency.sort((a, b) => a - b);
  return {
    depth,
    rejected,
    served: latency.length,
    p95: latency[Math.ceil(0.95 * latency.length) - 1],
  };
}
