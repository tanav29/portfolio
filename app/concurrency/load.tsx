import { useState } from "react";
import { Canvas, Slider, box, label, colors } from "./controls";
import { simulatePool } from "./models";
import s from "./guide.module.css";

export function Load() {
  const [rate, setRate] = useState(4);
  const [workers, setWorkers] = useState(5);
  const [cap, setCap] = useState(20);
  const [fan, setFan] = useState(100);
  const { depth, rejected, served, p95 } = simulatePool(rate, workers, cap);
  const peak = Math.max(...depth);
  const tail = 100 * (1 - 0.99 ** fan);
  return (
    <>
      <div className={s.lab}>
        <div className={s.inputs}>
          <Slider name="Arrivals / tick" min={1} max={8} value={rate} set={setRate} />
          <Slider name="Workers" min={1} max={16} value={workers} set={setWorkers} />
          <Slider name="Queue limit" max={80} value={cap} set={setCap} />
        </div>
        <Canvas
          height={194}
          description={"Queue peaks at " + peak + ". Last completion at tick " + (depth.length - 1)}
          draw={(c, w) => {
            const dx = (w - 8) / depth.length;
            label(c, "Waiting requests", 0, 18, undefined, "left");
            label(c, "Peak " + peak, w, 18, colors[2], "right");
            [0, 0.5, 1].forEach((f) => box(c, 0, 152 - 110 * f, w, 1, "#ffffff1f", 0));
            depth.forEach((n, i) => {
              const h = (n / Math.max(1, cap)) * 110;
              if (h)
                box(
                  c,
                  i * dx,
                  152 - h,
                  Math.max(1, dx * 0.83),
                  h,
                  i < 20 ? colors[1] : colors[0],
                  1,
                );
            });
            box(c, 20 * dx, 32, 1, 128, "white", 0);
            label(c, "0", 0, 176, undefined, "left");
            label(c, "Arrivals stop · 20", Math.min(w - 56, Math.max(57, 20 * dx)), 176, "white");
          }}
        />
        <div className={s.stats}>
          <span>
            Completed <b>{served}</b>
          </span>
          <span>
            Rejected <b>{rejected}</b>
          </span>
          <span>
            p95 latency <b>{p95} ticks</b>
          </span>
        </div>
        <p className={s.readout}>
          Capacity is {workers / 2} requests per tick.{" "}
          {rate > workers / 2
            ? "Demand exceeds capacity. A longer queue can hide overload for a while. Watch what happens to p95."
            : "The workers can keep up with this evenly spaced workload."}{" "}
          The last request finishes at tick {depth.length - 1}.
        </p>
      </div>
      <p>
        A <strong>semaphore</strong> can cap active calls and still leave an unbounded number of
        callers waiting. Here a full queue rejects new work. That’s load shedding. Backpressure
        means the producer slows down in response, for example by awaiting space in a bounded
        channel.
      </p>
      <details>
        <summary>How is latency measured? Where does Little’s law fit?</summary>
        <p>
          Each tick, workers finish jobs, new requests join the queue and idle workers take the
          oldest request. Excess arrivals are rejected. The graph shows the remaining queue against
          its limit. After 20 arrival ticks, the pool drains. Service takes exactly two ticks, with
          no retries or timeouts.
        </p>
        <p>
          p95 is the nearest-rank 95th percentile of arrival-to-completion times for accepted
          requests. A low p95 can hide high rejection. Track both. In a stable system, Little’s law
          gives mean in-flight work = throughput × mean time in system. Use the same boundary for
          all three measurements and keep percentiles out of that equation.
        </p>
      </details>
      <h3>What if one request needs 100 replies?</h3>
      <p>
        Each dependency independently misses a 200 ms deadline 1% of the time. Your response needs
        every reply. Move the slider to change how many calls you make in parallel.
      </p>
      <div className={s.lab}>
        <Slider name="Parallel calls" min={1} max={300} value={fan} set={setFan} />
        <Canvas
          height={98}
          description={tail.toFixed(1) + "% miss the deadline"}
          draw={(c, w) => {
            label(c, "Within deadline", 0, 25, colors[0], "left");
            label(c, "Late", w, 25, colors[2], "right");
            box(c, 0, 47, w, 29, colors[2]);
            box(c, 0, 47, w * (1 - tail / 100), 29, colors[0]);
          }}
        />
        <p className={s.readout}>
          <strong>{tail.toFixed(1)}% of requests miss the deadline.</strong> All {fan} calls must
          succeed on time, so the chance of at least one late reply is 1 − 0.99<sup>{fan}</sup>.
        </p>
      </div>
      <p>
        Shared networks, downstream pools and synchronized retries can correlate these delays. Check
        joint behavior in traces before using the independent model to set a production budget.
      </p>
    </>
  );
}
