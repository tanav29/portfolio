import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, StepBack, StepForward } from "lucide-react";
import { play as playCue } from "cuelume";
import s from "./guide.module.css";

export const colors = ["#79e1be", "#b9a1ff", "#ffc477", "#7dbfff"];
export const gray = "#a5aab5";
export type Context = CanvasRenderingContext2D;

export function box(
  c: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  radius = 4,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fill();
}

export function label(
  c: Context,
  text: string,
  x: number,
  y: number,
  color = gray,
  align: CanvasTextAlign = "center",
  size = 12,
) {
  c.fillStyle = color;
  c.font = "500 " + size + "px " + getComputedStyle(c.canvas).fontFamily;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(text, x, y);
}

export function Canvas({
  height,
  description,
  draw,
  seek,
}: {
  height: number;
  description: string;
  draw: (c: Context, width: number) => void;
  seek?: (x: number, width: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const paint = () => {
      const width = canvas.clientWidth;
      if (!width) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const c = canvas.getContext("2d")!;
      c.scale(ratio, ratio);
      draw(c, width);
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    document.fonts.addEventListener("loadingdone", paint);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", paint);
    };
  }, [height, draw]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={description}
      style={{ height }}
      className={seek ? s.seek : undefined}
      onPointerDown={(e) => {
        if (!seek) return;
        playCue("select", { emphasis: "subtle" });
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e.nativeEvent.offsetX, e.currentTarget.clientWidth);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId))
          seek?.(e.nativeEvent.offsetX, e.currentTarget.clientWidth);
      }}
    />
  );
}

export function Choices<T extends string>({
  options,
  value,
  select,
  name,
}: {
  options: readonly T[];
  value: T;
  select: (v: T) => void;
  name: string;
}) {
  return (
    <div className={s.choices} role="group" aria-label={name}>
      {options.map((o) => (
        <button key={o} aria-pressed={o === value} data-cuelume-select onClick={() => select(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Slider({
  name,
  value,
  set,
  min = 0,
  max,
  unit = "",
}: {
  name: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max: number;
  unit?: string;
}) {
  return (
    <label className={s.slider}>
      <span>
        {name}{" "}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        data-cuelume-select
        data-cuelume-emphasis="subtle"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}

export function Player({
  value,
  max,
  set,
  unit = "Step",
}: {
  value: number;
  max: number;
  set: (n: number) => void;
  unit?: string;
}) {
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (value >= max) {
      play(false);
      return;
    }
    const timer = setTimeout(() => set(value + 1), unit === "Tick" ? 500 : 1300);
    return () => clearTimeout(timer);
  }, [playing, value, max, set, unit]);
  const jump = (n: number) => {
    play(false);
    set(n);
  };
  return (
    <div className={s.player}>
      <button
        className={s.play}
        data-cuelume-toggle
        onClick={() => {
          if (value === max) set(0);
          play(!playing);
        }}
      >
        {playing ? <Pause /> : value === max ? <RotateCcw /> : <Play />}
        {playing ? "Pause" : value === max ? "Replay" : "Play"}
      </button>
      <button aria-label="Previous step" data-cuelume-navigate disabled={!value} onClick={() => jump(value - 1)}>
        <StepBack />
      </button>
      <button aria-label="Next step" data-cuelume-navigate disabled={value === max} onClick={() => jump(value + 1)}>
        <StepForward />
      </button>
      <input
        aria-label={unit}
        type="range"
        data-cuelume-select
        data-cuelume-emphasis="subtle"
        min={0}
        max={max}
        value={value}
        onChange={(e) => jump(+e.target.value)}
      />
      <span>
        {unit} {value} / {max}
      </span>
    </div>
  );
}
