"use client";

import { colors } from "./controls";
import { Scheduler } from "./scheduler";
import { Counter, LockOrder, Publication } from "./shared";
import { EventLoop, Languages } from "./runtime";
import { Load } from "./load";
import s from "./guide.module.css";

const chapters = [
  ["scheduling", "Scheduling"],
  ["race", "Races"],
  ["memory", "Memory ordering"],
  ["locks", "Deadlocks"],
  ["event-loop", "Event loop"],
  ["languages", "Runtimes"],
  ["toolbox", "Overload"],
];

function Threads() {
  return (
    <svg className={s.threads} viewBox="0 0 324 124" fill="none" aria-hidden="true">
      {colors.map((color, i) => {
        const a = 19 + i * 28,
          b = 19 + [2, 0, 3, 1][i] * 28;
        const path =
          "M6 " +
          a +
          " H54 C104 " +
          a +
          " 88 " +
          b +
          " 142 " +
          b +
          " H180 C230 " +
          b +
          " 220 " +
          (122 - a) +
          " 270 " +
          (122 - a) +
          " H318";
        return (
          <g key={color}>
            <path d={path} stroke="#0a0b0d" strokeWidth="21" />
            {[-6, -3, 0, 3, 6].map((d) => (
              <path
                key={d}
                d={path}
                transform={"translate(0 " + d + ")"}
                stroke={color}
                strokeWidth="1.5"
                opacity={1 - Math.abs(d) / 16}
              />
            ))}
            <circle cx="6" cy={a} r="4" fill={color} />
            <circle cx="318" cy={122 - a} r="4" fill={color} />
          </g>
        );
      })}
    </svg>
  );
}

export default function Guide() {
  return (
    <article className={s.guide} id="top">
      <header className={s.hero}>
        <div>
          <h1>Concurrency</h1>
          <p>
            How fast can one thread handle four requests? Each runs for two ticks, waits for I/O,
            then runs for one last tick.
          </p>
        </div>
        <Threads />
      </header>
      <nav className={s.contents} aria-label="Experiments">
        {chapters.map(([id, title]) => (
          <a key={id} href={"#" + id}>
            {title}
          </a>
        ))}
      </nav>

      <section id="scheduling">
        <h2 className="sr-only">Four requests, three schedules</h2>
        <Scheduler />
        <details>
          <summary>Where do processes, threads, cores and tasks fit?</summary>
          <p>
            A <strong>process</strong> owns an address space. Its <strong>threads</strong> share
            that memory, but each has its own stack and saved execution state. The OS schedules
            runnable threads on logical CPUs. A physical <strong>core</strong> executes instructions
            and may expose multiple logical CPUs that share resources.
          </p>
          <p>
            A <strong>task</strong> is a unit of work. A runtime can run thousands of tasks on a few
            threads, suspending one when it waits and resuming another. A blocking system call can
            park the whole calling thread. A non-blocking API lets the runtime register interest and
            return to other work.
          </p>
          <p>
            With more runnable threads than logical CPUs, the OS can preempt a thread and restore
            another’s state. This context switch costs time and can disturb caches. Try the CPU-only
            workload above before adding threads to a compute-heavy service.
          </p>
        </details>
      </section>

      <section id="race">
        <h2>Can two increments add up to one?</h2>
        <p>
          Two threads each increment a counter once. Start with the highlighted order, then try to
          lose an update with a mutex or an atomic increment.
        </p>
        <Counter />
      </section>

      <section id="memory">
        <h2>Can the flag arrive before the data?</h2>
        <p>
          One thread writes 42 and raises a flag. Another sees the flag and reads the data.
          Initially the data is zero and the flag is false. Which orderings rule out reading zero?
        </p>
        <Publication />
      </section>

      <section id="locks">
        <h2>Two locks, no progress</h2>
        <p>
          Both transfers need exclusive access to accounts X and Y. Step through the acquisitions
          and watch which thread is waiting for the other.
        </p>
        <LockOrder />
        <p>
          With a global lock order, every nested acquisition moves toward a higher rank. A cycle
          would have to climb strictly uphill and return to its starting rank. That’s impossible.
          Every code path acquiring those locks has to follow the rule.
        </p>
        <details>
          <summary>Deadlock, livelock or starvation?</summary>
          <p>
            In a deadlock, the participants can’t proceed. In a livelock they keep reacting, perhaps
            both repeatedly releasing and retrying in sync. With starvation, other tasks make
            progress while one rarely or never gets a turn.
          </p>
          <p>
            A wait cycle can cross a pool boundary. If every worker submits a child to the same
            bounded pool and blocks waiting for it, no worker is free to start a child. Look at
            blocked stacks and queue depth together. Avoid holding scarce resources across a wait
            for work that also needs them.
          </p>
        </details>
      </section>

      <section id="event-loop">
        <h2>Which callback runs next?</h2>
        <p>
          One JavaScript thread, a resolved promise and a timer. Predict where Q lands relative to M
          and the timer. Then change how Q gets queued.
        </p>
        <EventLoop />
      </section>

      <section id="languages">
        <h2>When A fails, who stops B?</h2>
        <p>
          Start two independent reads. A fails while B is still in flight. Compare what each API
          promises about B when the caller sees the error.
        </p>
        <Languages />
        <details>
          <summary>Who owns a task’s lifetime?</summary>
          <p>
            Lexical scope controls where a name is visible. A closure can keep the object it
            references alive long after that scope returns. In{" "}
            <strong>structured concurrency</strong>, a parent scope also owns the lifetime of its
            child tasks and waits for them to finish before exiting.
          </p>
          <p>
            A timeout can stop the caller waiting while the underlying operation continues.
            Propagate a deadline, cancel work that no longer has a consumer and wait for cleanup
            where required. A remote write may already have committed. Use an idempotency key before
            retrying an operation that must happen only once.
          </p>
        </details>
      </section>

      <section id="toolbox">
        <h2>How much concurrency is too much?</h2>
        <p>
          Requests arrive for 20 ticks. Each occupies a worker for two ticks. Try to serve every
          request with a p95 of two ticks. Then halve the workers and increase the queue limit.
        </p>
        <Load />
      </section>
      <footer>
        <a href="#top">Back to the top ↑</a>
      </footer>
    </article>
  );
}
