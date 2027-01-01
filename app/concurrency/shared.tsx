import { useState } from "react";
import { Canvas, Choices, Player, box, colors, label } from "./controls";
import { histories, strategies, type Strategy } from "./models";
import s from "./guide.module.css";

export function Counter() {
  const [strategy, setStrategy] = useState<Strategy>("Load + store");
  const [index, setIndex] = useState(1);
  const [step, setStep] = useState(0);
  const paths = histories(strategy);
  const path = paths[index];
  const stale = paths.filter((p) => p[p.length - 1].value === 1).length;
  const current = path[step - 1];
  const result = current?.value ?? 0;
  return (
    <>
      <div className={s.lab}>
        <div className={s.toolbar}>
          <Choices
            options={strategies}
            value={strategy}
            select={(v) => {
              setStrategy(v);
              setStep(0);
              setIndex(0);
            }}
            name="Counter implementation"
          />
          <strong>
            {stale} of {paths.length} orders lose an update
          </strong>
        </div>
        <div className={s.paths}>
          {paths.map((p, i) => (
            <button
              key={i}
              aria-pressed={index === i}
              data-cuelume-select
              onClick={() => {
                setStep(0);
                setIndex(i);
              }}
            >
              {p.map((v) => "AB"[v.worker]).join("")}{" "}
              <span data-loss={p[p.length - 1].value === 1}>→ {p[p.length - 1].value}</span>
            </button>
          ))}
        </div>
        <Canvas
          height={205}
          description={
            path.map((v) => "AB"[v.worker] + " " + v.action).join(", ") +
            ". Current value " +
            result
          }
          draw={(c, w) => {
            const unit = w / 3;
            ["Thread A", "Thread B", "Counter"].forEach((name, i) =>
              label(c, name, (i + 0.5) * unit, 18, colors[i]),
            );
            path.forEach(({ action, worker, value }, i) => {
              c.globalAlpha = i < step ? 1 : 0.5;
              const y = 39 + 41 * i;
              if (i === step - 1) box(c, 0, y - 3, w, 36, "#ffffff12");
              box(c, worker * unit + 4, y, unit - 8, 30, colors[worker] + "29");
              label(c, action, (worker + 0.5) * unit, y + 15, colors[worker]);
              label(c, String(value), unit * 2.5, y + 15, colors[2]);
            });
          }}
        />
        <Player key={strategy + index} max={path.length} value={step} set={setStep} />
        <p className={s.readout} aria-live="polite">
          Counter = {result}.{" "}
          {step === path.length
            ? result === 1
              ? "Both threads read zero. The second store overwrote the first increment."
              : "Both increments survived this order."
            : !current
              ? "Pick an order above. Each letter advances that thread by one operation."
              : strategy === "Mutex" && step % 2
                ? "The reader holds the lock until it stores. The other thread must wait."
                : "Thread " + "AB"[current.worker] + " just completed “" + current.action + "”."}
        </p>
      </div>
      <p>
        A <strong>race condition</strong> makes correctness depend on timing. Here each load and
        store is atomic, yet the pair can lose an update. A <strong>data race</strong> in Rust
        requires conflicting accesses without a happens-before ordering, at least one write and at
        least one non-atomic access. This example has a logical race with no data race.
      </p>
      <details>
        <summary>Why isn’t four out of six a probability?</summary>
        <p>
          Each thread must load before it stores. Choosing any two of four slots for A gives six
          legal orders under sequential consistency. Real schedulers don’t sample these uniformly.
          Repeating a test a million times can still miss a legal execution.
        </p>
        <p>
          A mutex gives one thread exclusive access across both operations. The model hides lock
          attempts and shows only successful operations. An atomic <code>fetch_add</code> has a
          single <strong>linearization point</strong>, the instant at which the update appears to
          take effect. Even sequentially consistent loads and stores lack that guarantee as a pair.
        </p>
      </details>
    </>
  );
}

export function Publication() {
  const [release, setRelease] = useState(true);
  const [acquire, setAcquire] = useState(false);
  const safe = release && acquire;
  return (
    <>
      <div className={s.lab}>
        <div className={s.pair}>
          <div>
            <strong>Producer</strong>
            <Choices
              name="Flag store"
              options={["Relaxed", "Release"]}
              value={release ? "Release" : "Relaxed"}
              select={(v) => setRelease(v === "Release")}
            />
          </div>
          <div>
            <strong>Consumer</strong>
            <Choices
              name="Flag load"
              options={["Relaxed", "Acquire"]}
              value={acquire ? "Acquire" : "Relaxed"}
              select={(v) => setAcquire(v === "Acquire")}
            />
          </div>
        </div>
        <Canvas
          height={185}
          description={
            safe
              ? "Release synchronizes with acquire. Payload is 42."
              : "No synchronization. Payload may be 0 or 42."
          }
          draw={(c, w) => {
            const x = w * 0.25,
              y = w * 0.75;
            const ink = safe ? colors[0] : colors[2];
            for (const mid of [x, y]) {
              box(c, mid - 1, 40, 2, 104, "#555864");
              label(c, "↓", mid, 94, "white");
            }
            c.strokeStyle = ink;
            c.lineWidth = 2;
            if (!safe) c.setLineDash([4, 5]);
            c.beginPath();
            c.moveTo(x, 143);
            c.lineTo(y, 42);
            c.stroke();
            box(c, w / 2 - 60, 81, 120, 23, "#14161b");
            label(c, safe ? "synchronizes →" : "no guarantee", w / 2, 93, ink);
            [
              "data ← 42",
              "ready ← true",
              "ready → true",
              safe ? "data → 42" : "data → 0 or 42",
            ].forEach((v, i) => {
              const mid = i < 2 ? x : y,
                top = i % 2 ? 133 : 22;
              box(c, mid - x + 4, top, x * 2 - 8, 36, "#282b32");
              label(c, v, mid, top + 18, i === 3 ? ink : "white");
            });
          }}
        />
        <p className={s.readout} aria-live="polite">
          {safe
            ? "The flag load reads the release store. That edge orders the earlier payload write before the later read. Zero is forbidden."
            : "The consumer sees ready = true, yet a payload of zero is allowed. A matching release and acquire are required for this handoff."}
        </p>
      </div>
      <p>
        Both variables are Rust atomics. The data accesses use <code>Relaxed</code>. That’s enough
        to keep each access indivisible. The flag must also publish a write to a <em>different</em>{" "}
        location. Change either side and follow the diagonal.
      </p>
      <details>
        <summary>What exactly does happens-before prove?</summary>
        <pre>{`// Producer
data.store(42, Relaxed);
ready.store(true, ${release ? "Release" : "Relaxed"});

// Consumer
if ready.load(${acquire ? "Acquire" : "Relaxed"}) {
    let value = data.load(Relaxed);
    // ${safe ? "value must be 42" : "value may be 0 or 42"}
}`}</pre>
        <p>
          Program order on each thread plus the synchronizes-with edge gives a transitive ordering
          from the data store to the data load. There is only one producer, one publication and no
          later overwrite. Without the edge, the model permits a stale read even if your laptop
          never exhibits one.
        </p>
        <p>
          Replacing the payload with unsafely shared non-atomic data would make the missing edge a
          potential data race and undefined behavior. Stronger ordering on an unrelated flag cannot
          fix a broken ownership protocol. See{" "}
          <a href="https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html">
            Rust’s ordering rules
          </a>
          .
        </p>
      </details>
    </>
  );
}

export function LockOrder() {
  const [ordered, setOrdered] = useState(false);
  const [step, setStep] = useState(0);
  const frames = ordered
    ? [
        ["free", "free", "Both threads need X and Y."],
        ["A", "free", "A acquires X."],
        ["A", "free", "B waits for X without holding Y."],
        ["A", "A", "A acquires Y and can finish."],
        ["free", "free", "A releases both locks."],
        ["B", "B", "B acquires X, then Y."],
        ["free", "free", "B finishes and releases both locks."],
      ]
    : [
        ["free", "free", "Both threads need X and Y."],
        ["A", "free", "A acquires X."],
        ["A", "B", "B acquires Y."],
        ["A", "B", "A waits for Y while holding X."],
        ["A", "B", "B waits for X. Neither thread can reach its unlock."],
      ];
  const [x, y, message] = frames[step];
  const aWait = !ordered && step >= 3;
  const bWait = ordered ? step === 2 || step === 3 : step === 4;
  return (
    <div className={s.lab}>
      <Choices
        name="Lock acquisition order"
        options={["Opposite order", "X before Y"]}
        value={ordered ? "X before Y" : "Opposite order"}
        select={(v) => {
          setStep(0);
          setOrdered(v === "X before Y");
        }}
      />
      <Canvas
        height={154}
        description={message}
        draw={(c, w) => {
          [x, y].forEach((owner, i) => {
            const left = (i * w) / 2;
            box(c, left + 3, 22, w / 2 - 6, 46, "#262930");
            label(
              c,
              "Lock " + "XY"[i] + " · " + (owner === "free" ? "free" : "held by " + owner),
              left + w / 4,
              45,
              owner === "free" ? undefined : colors[owner === "A" ? 0 : 1],
            );
          });
          label(
            c,
            aWait ? "A waits for B →" : "Thread A",
            w / 4,
            101,
            aWait ? colors[2] : colors[0],
          );
          label(
            c,
            bWait ? "← B waits for A" : "Thread B",
            w * 0.75,
            101,
            bWait ? colors[2] : colors[1],
          );
          label(
            c,
            aWait && bWait ? "Cycle detected · deadlock" : "No cycle",
            w / 2,
            136,
            aWait && bWait ? colors[2] : undefined,
          );
        }}
      />
      <Player key={String(ordered)} value={step} max={frames.length - 1} set={setStep} />
      <p className={s.readout} aria-live="polite">
        {message}
      </p>
    </div>
  );
}
