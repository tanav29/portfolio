"use client";

import { bind, play, setEnabled, setVolume, unlock } from "cuelume";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

const preferenceKey = "portfolio-sound";
const markedControl = "[data-cuelume-tap], [data-cuelume-type], [data-cuelume-select], [data-cuelume-toggle], [data-cuelume-open], [data-cuelume-close], [data-cuelume-navigate], [data-sound-control]";

export function SoundToggle() {
  const [enabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    let saved = true;
    try {
      saved = localStorage.getItem(preferenceKey) !== "off";
    } catch {
      // Sound still works for this visit if storage is unavailable.
    }
    setEnabled(saved);
    setVolume(0.35);
    setSoundEnabled(saved);
    const unbind = bind();
    // Cover links in rendered Markdown and other controls without an explicit cue.
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest("a[href], button, input[type=button], input[type=submit]");
      if (!control || control.closest(markedControl) || control.matches(":disabled, [aria-disabled=true]")) return;
      if (control instanceof HTMLAnchorElement) {
        const url = new URL(control.href, window.location.href);
        const isSection = url.origin === window.location.origin && url.pathname === window.location.pathname && !!url.hash;
        const isPage = url.origin === window.location.origin && !isSection;
        play(isSection ? "select" : isPage ? "navigate" : "tap", { emphasis: "subtle" });
      } else {
        play("tap", { emphasis: "subtle" });
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      unbind();
    };
  }, []);

  function toggleSound() {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
    try {
      localStorage.setItem(preferenceKey, next ? "on" : "off");
    } catch {
      // The preference remains active until the page is closed.
    }
    if (next) {
      void unlock().then((ready) => {
        if (ready) play("toggle", { emphasis: "subtle" });
      });
    }
  }

  return (
    <button
      type="button"
      data-sound-control
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label="Interaction sounds"
      className="section-link inline-flex min-h-10 items-center gap-1.5"
    >
      {enabled ? <Volume2 size={14} aria-hidden /> : <VolumeX size={14} aria-hidden />}
      Sound {enabled ? "on" : "off"}
    </button>
  );
}
