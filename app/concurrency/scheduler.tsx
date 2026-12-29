import { useState } from "react";
import { Canvas, Choices, Player, Slider, box, colors, label } from "./controls";
import { modes, schedule, type Mode } from "./models";
import s from "./guide.module.css";

function bounds(width: number) {
  const left = width < 500 ? 52 : 82;
  return { left, span: width - left - 12 };
}

export function Scheduler() {
  const [mode, setMode] = useState<Mode>("Concurrent");
  const [wait, setWait] = useState(5);
  const [tick, setTick] = useState(6);
  const { jobs, slots, ticks, utilization } = schedule(mode, wait);
  const now = Math.min(tick, ticks);
  const cores = slots.length;
  const summary = jobs
    .map((j) => j.name + " " + (now >= j.end ? "done" : j.trace[now] || "queued"))
    .join(", ");
  const running = slots.map((row) => row[now]).filter(Boolean);
  const waiting = jobs.filter((j) => j.trace[now] === "I/O").map((j) => j.name);
  return (
    <>
      <div className={s.lab}>
        <div className={s.toolbar}>
          <Choices
            options={modes}
            name="Execution model"
            value={mode}
            select={(m) => {
              setMode(m);
              setTick(0);
            }}
          />
          <Slider
            name="I/O wait"
            max={10}
            value={wait}
            set={(n) => {
              setWait(n);
              setTick(0);
            }}
            unit=" ticks"
          />
        </div>
        <div className={s.strip}>
          <span>
            {cores} {cores === 1 ? "thread · 1 core" : "threads · 2 cores"}
          </span>
          <div className={s.legend}>
            <span>Running</span>
            <span>I/O</span>
            <span>Ready</span>
          </div>
        </div>
        <Canvas
          height={268}
          description={
            mode + " schedule. Tick " + now + ". " + summary + ". Total " + ticks + " ticks."
          }
          seek={(x, w) => {
            const { left, span } = bounds(w);
            setTick(Math.max(0, Math.min(ticks, Math.round(((x - left) * ticks) / span))));
          }}
          draw={(c, w) => {
            const { left, span } = bounds(w);
            const dx = span / ticks;
            const every = Math.ceil(42 / dx);
            for (let i = 0; i <= ticks; i++) {
              const x = left + i * dx;
              if ((i % every === 0 && (ticks - i) * dx > 26) || i === ticks)
                label(c, String(i), x, 14);
              box(c, x, 30, 1, 225, "#ffffff0c", 0);
            }
            const drawRow = (row: string[], y: number, name: string, color?: string) => {
              label(c, name, 0, y + 12, color, "left", w < 500 ? 11 : 13);
              box(c, left, y, span, 24, "#ffffff06");
              for (let i = 0; i < row.length;) {
                const type = row[i];
                let end = i + 1;
                while (row[end] === type) end++;
                const x = left + i * dx + 1,
                  width = (end - i) * dx - 2;
                i = end;
                if (!type) continue;
                const ink = color ?? colors["ABCD".indexOf(type)];
                if (type === "Ready") {
                  for (let d = 3; d < width; d += 6) box(c, x + d, y + 11, 2, 2, ink + "aa", 1);
                } else if (type === "I/O") {
                  c.save();
                  box(c, x, y, width, 24, ink + "18");
                  c.clip();
                  c.strokeStyle = ink + "99";
                  for (let d = 0; d < width + 24; d += 6) {
                    c.beginPath();
                    c.moveTo(x + d, y);
                    c.lineTo(x + d - 24, y + 24);
                    c.stroke();
                  }
                  c.restore();
                } else {
                  box(c, x, y, width, 24, ink);
                  if (width > 22)
                    label(
                      c,
                      type === "CPU" ? name.slice(-1) : type,
                      x + width / 2,
                      y + 12,
                      "#101216",
                    );
                }
              }
            };
            jobs.forEach((j, i) => drawRow(j.trace, 34 + 36 * i, "Task " + j.name, colors[i]));
            box(c, 0, 181, w, 1, "#ffffff20", 0);
            slots.forEach((row, i) => drawRow(row, 196 + i * 34, "Core " + (i + 1)));
            if (cores === 1)
              label(c, "One instruction stream at a time", left, 246, undefined, "left", 11);
            const x = left + now * dx;
            box(c, x - 1, 25, 2, cores === 1 ? 201 : 234, "#fff", 1);
            box(c, x - 4, 24, 8, 6, "white", 2);
          }}
        />
        <Player key={mode + wait} unit="Tick" max={ticks} value={now} set={setTick} />
        <p className={s.status}>
          {now === ticks ? (
            "All four requests have finished."
          ) : (
            <>
              {running.length ? "Running " + running.join(" and ") + "." : "CPU idle."}
              {waiting.length > 0 && " Waiting for I/O on " + waiting.join(", ") + "."}
            </>
          )}
        </p>
        <div className={s.stats}>
          <span>
            Finish <b>{ticks} ticks</b>
          </span>
          <span>
            CPU busy <b>{Math.round(utilization * 100)}%</b>
          </span>
          <span>
            vs. sequential <b>{((4 * (3 + wait)) / ticks).toFixed(2)}×</b>
          </span>
        </div>
      </div>
      <p className={s.note}>
        {mode === "Sequential"
          ? "One request owns the thread until it finishes. During I/O, the other three stay in line."
          : mode === "Concurrent"
            ? "One thread switches tasks when a CPU burst ends. Stripes show network waits. Dots mark tasks ready to run as soon as the CPU is free."
            : "Two threads on two cores can execute at once. A blank column across both cores means every unfinished request is waiting for I/O."}
      </p>
      <p>
        Set I/O to zero. The single thread needs 12 ticks either way. With two cores the same work
        takes six. Now increase the wait. <strong>Concurrency</strong> lets multiple requests stay
        in progress. <strong>Parallelism</strong> lets multiple CPU bursts execute at the same
        instant.
      </p>
      <details>
        <summary>Can you predict the fastest possible finish?</summary>
        <p>
          Each request needs two CPU ticks, an independent I/O wait and one final CPU tick. With{" "}
          {cores} {cores === 1 ? "core" : "cores"}, the work alone takes at least {12 / cores}{" "}
          ticks. The last request can’t finish its first burst before tick {8 / cores}. Add the wait
          and its last tick to get another lower bound of {8 / cores + wait + 1}.
        </p>
        <p>
          The stronger bound is <b>{Math.max(12 / cores, 8 / cores + wait + 1)} ticks</b>. This
          trace takes {ticks}. A lower bound needn’t be achievable under every policy. Here the
          oldest ready task goes first, ties go alphabetically, and a CPU burst runs to completion.
          The sequential policy admits only one task at a time.
        </p>
        <p>
          These are simulated ticks. The model ignores dispatch cost, cache misses and contention
          for I/O. CPU busy time is 12 divided by total available core ticks. Speedup compares
          elapsed time with the sequential run at the same wait.
        </p>
      </details>
    </>
  );
}
