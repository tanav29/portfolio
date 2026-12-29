import { useState } from "react";
import { Canvas, Choices, Player, box, label, colors } from "./controls";
import s from "./guide.module.css";

const script = [
  'log("start")',
  'setTimeout(() => log("timer"), 0)',
  "Promise.resolve().then(() => {",
  '  log("P")',
  '  queueMicrotask(() => log("Q"))',
  "})",
  'queueMicrotask(() => log("M"))',
  'log("end")',
];

export function EventLoop() {
  const [nested, setNested] = useState(true);
  const [step, setStep] = useState(0);
  const frames: [number, string, string, string, string, string][] = [
    [-1, "script", "", "", "", "Predict the output. Here log stands for console.log."],
    [0, "script", "", "", "start", "Synchronous code runs first."],
    [
      1,
      "script",
      "",
      "scheduled",
      "start",
      "The host starts a timer. Its callback can’t interrupt the script.",
    ],
    [
      2,
      "script",
      "P",
      "scheduled",
      "start",
      "The promise is already fulfilled. Its reaction joins the microtask queue.",
    ],
    [
      6,
      "script",
      "P M",
      "scheduled",
      "start",
      "M goes behind P. Both wait for the script to return.",
    ],
    [
      7,
      "",
      "P M",
      "scheduled",
      "start end",
      "The script returns. The browser starts a microtask checkpoint.",
    ],
    [3, "P", "M", "scheduled", "start end P", "P runs first. M is still waiting."],
    [
      4,
      "P",
      nested ? "M Q" : "M",
      nested ? "scheduled" : "two timers",
      "start end P",
      nested
        ? "P appends Q behind M. The checkpoint continues until the queue is empty."
        : "P registers a second timer. Q now needs a separate task.",
    ],
    [
      6,
      "M",
      nested ? "Q" : "",
      nested ? "scheduled" : "two timers",
      "start end P M",
      "M runs before Q because M was enqueued first.",
    ],
    ...((nested
      ? [
          [
            4,
            "Q",
            "",
            "scheduled",
            "start end P M Q",
            "The new microtask runs in the same checkpoint.",
          ],
          [
            1,
            "timer",
            "",
            "",
            "start end P M Q timer",
            "The checkpoint has ended. The eligible timer runs in a later task.",
          ],
        ]
      : [
          [
            1,
            "timer",
            "",
            "Q pending",
            "start end P M timer",
            "The first timer was registered earlier with the same delay.",
          ],
          [
            4,
            "Q",
            "",
            "",
            "start end P M timer Q",
            "Q runs in a separate timer task. A rendering opportunity may occur between tasks.",
          ],
        ]) as [number, string, string, string, string, string][]),
  ];
  const [line, stack, micro, timer, output, note] = frames[step];
  return (
    <>
      <div className={s.lab}>
        <div className={s.toolbar}>
          <strong>Schedule Q with</strong>
          <Choices
            options={["Microtask", "Timer"]}
            name="Schedule Q"
            value={nested ? "Microtask" : "Timer"}
            select={(v) => {
              setNested(v === "Microtask");
              setStep(0);
            }}
          />
        </div>
        <div className={s.split}>
          <pre>
            {script.map((code, i) => (
              <span key={i} data-current={line === i}>
                {i === 4 && !nested ? '  setTimeout(() => log("Q"), 0)' : code}
              </span>
            ))}
          </pre>
          <Canvas
            height={218}
            description={
              "Running " +
              (stack || "nothing") +
              ", queued microtasks " +
              (micro || "none") +
              ", timers " +
              (timer || "none")
            }
            draw={(c, w) => {
              ["Running", "Microtasks · FIFO", "Timers"].forEach((name, i) => {
                const top = i * 72;
                label(c, name, 0, top + 12, undefined, "left");
                const entries = i === 1 && micro ? micro.split(" ") : [[stack, micro, timer][i]];
                entries.forEach((v, j) => {
                  const size = w / entries.length;
                  box(c, j * size, top + 27, size - 3, 35, v ? colors[i] + "20" : "#ffffff08");
                  label(c, v || "empty", j * size + size / 2, top + 44, v ? colors[i] : undefined);
                });
              });
            }}
          />
        </div>
        <p className={s.console}>
          Console <code>{output || "—"}</code>
        </p>
        <Player key={String(nested)} value={step} max={frames.length - 1} set={setStep} />
        <p className={s.readout} aria-live="polite">
          {note}
        </p>
      </div>
      <p>
        A browser runs each callback to completion. At a <strong>microtask checkpoint</strong>, it
        drains promise reactions and queued microtasks, including new ones they enqueue. A
        zero-delay timer only becomes eligible for a later task. Try moving Q across that boundary.
      </p>
      <details>
        <summary>Why can await still freeze the UI?</summary>
        <p>
          After <code>await Promise.resolve()</code>, the continuation is a microtask. A loop that
          keeps replenishing that queue can starve timers and rendering. Yield through a task
          boundary for short chunks, or move sustained CPU work to a Web Worker.
        </p>
        <p>
          This trace assumes a single browser window with no other script activity. It groups
          callback returns and omits rendering. Node has additional queues and phases. See{" "}
          <a href="https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide">
            MDN on microtasks
          </a>
          .
        </p>
      </details>
    </>
  );
}

const examples = {
  JavaScript: {
    code: "const [a, b] = await Promise.all([\n  loadA(), loadB()\n])",
    units: "Promises",
    runtime: "Event loop",
    fail: "B keeps running",
    text: "Calling both functions starts the work. Promise.all rejects on the first rejection. Promise.race settles with the first settlement, even a rejection. Neither automatically stops the other operation. Pass an AbortSignal to participating operations and abort when the result becomes useless.",
    cpu: "Use Web Workers or a Node worker pool for CPU work. An async function runs synchronously until it suspends.",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race",
  },
  Rust: {
    code: "let (a, b) = tokio::try_join!(\n    load_a(), load_b()\n)?;",
    units: "Futures",
    runtime: "One Tokio task",
    fail: "B future dropped",
    text: "The task polls both futures. A pending future registers a wakeup, letting the executor run other work. On error the remaining inline future is dropped. A separately spawned task can survive a dropped JoinHandle. Check cancellation safety before interrupting a write.",
    cpu: "Use a CPU pool or bounded blocking workers. Send allows ownership to cross threads. Sync allows shared references to cross them. std::thread::scope joins scoped threads before returning, so they can borrow local data.",
    url: "https://docs.rs/tokio/latest/tokio/macro.try_join.html",
  },
  Go: {
    code: "g, ctx := errgroup.WithContext(ctx)\ng.Go(func() error { return loadA(ctx) })\ng.Go(func() error { return loadB(ctx) })\nerr := g.Wait()",
    units: "Goroutines",
    runtime: "Go scheduler",
    fail: "B gets a signal",
    text: "The first non-nil error cancels the derived context. Wait still waits for all workers. B must observe the context or call a context-aware API. A goroutine stuck on a channel send may need a select case for ctx.Done().",
    cpu: "The runtime multiplexes goroutines over OS threads. Channels transfer values, but sending a pointer can still leave both sides sharing mutable data.",
    url: "https://pkg.go.dev/golang.org/x/sync/errgroup",
  },
  Python: {
    code: "async with asyncio.TaskGroup() as group:\n    a = group.create_task(load_a())\n    b = group.create_task(load_b())",
    units: "Coroutines",
    runtime: "asyncio loop",
    fail: "B asked to cancel",
    text: "A non-cancellation exception requests sibling cancellation. The group waits for cleanup and usually raises an exception group. Use finally for cleanup and propagate CancelledError. Blocking calls occupy the event-loop thread.",
    cpu: "For CPU-heavy Python on a GIL-enabled CPython build, consider a process pool. Free-threaded builds and native extensions that release the GIL have different tradeoffs.",
    url: "https://docs.python.org/3/library/asyncio-task.html#task-groups",
  },
  Java: {
    code: "var a = CompletableFuture.supplyAsync(this::loadA, pool);\nvar b = CompletableFuture.supplyAsync(this::loadB, pool);\nCompletableFuture.allOf(a, b).join();",
    units: "Suppliers",
    runtime: "Executor",
    fail: "Waits for B",
    text: "allOf completes after all inputs complete. If A fails early, B still runs. A stalled B can hold up observation of A’s failure. Bound external calls with deadlines.",
    cpu: "Virtual threads make blocking operations cheaper to represent, while the CPU still limits compute throughput. Limit simultaneous database calls separately, for example with a semaphore.",
    url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html#allOf(java.util.concurrent.CompletableFuture...)",
  },
};

export function Languages() {
  const [name, setName] = useState<keyof typeof examples>("Rust");
  const item = examples[name];
  return (
    <div className={s.lab}>
      <Choices<keyof typeof examples>
        name="Runtime"
        options={Object.keys(examples) as (keyof typeof examples)[]}
        value={name}
        select={setName}
      />
      <Canvas
        height={120}
        description={[item.units, item.runtime, item.fail].join(". ")}
        draw={(c, w) => {
          const part = w / 3;
          box(c, part / 2, 69, part * 2, 2, "#646873");
          [item.units, item.runtime, item.fail].forEach((v, i) => {
            const mid = part * (i + 0.5);
            label(c, ["Work", "Runs on", "If A fails"][i], mid, 26);
            box(c, part * i + 3, 48, part - 6, 44, "#252830");
            const words = v.split(" ");
            if (part < 125 && v.length > 10 && words.length > 1) {
              label(c, words.shift()!, mid, 61, colors[i], "center", 11);
              label(c, words.join(" "), mid, 78, colors[i], "center", 11);
            } else label(c, v, mid, 70, colors[i], "center", part < 140 ? 10 : 12);
          });
        }}
      />
      <pre>{item.code}</pre>
      <p>{item.text}</p>
      <p>{item.cpu}</p>
      <a href={item.url}>{name} reference ↗</a>
    </div>
  );
}
