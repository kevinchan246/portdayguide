"use client";

import { useEffect, useRef } from "react";
import "./rides/runtime.css";

// A direct link can start scrolling while the placeholder, fonts and route form
// are still changing height. Keep the linked section in view only during load.
function preserveArticleTarget(shell: HTMLElement) {
  const target = document.querySelector(":target");
  if (!target || !(shell.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  const hash = location.hash;
  const events = new AbortController();
  const align = () => {
    if (!events.signal.aborted && target.isConnected && location.hash === hash) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  };
  const resize = new ResizeObserver(align);
  const stop = () => {
    events.abort();
    resize.disconnect();
    window.clearTimeout(limit);
  };
  const limit = window.setTimeout(stop, 3000);
  for (const name of ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"]) {
    window.addEventListener(name, stop, { passive: true, capture: true, signal: events.signal });
  }
  resize.observe(document.body);
  resize.observe(shell);
  void document.fonts.ready.then(align);
  return stop;
}

export function RidePlanner({ port, topic = "", focusOnMount = false }: {
  port: string;
  topic?: string;
  focusOnMount?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const releaseTarget = focusOnMount || !location.hash ? undefined : preserveArticleTarget(element);
    let disposed = false;
    let started = false;
    let stop: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    const mount = async () => {
      if (started || disposed) return;
      started = true;
      observer?.disconnect();
      try {
        const { mountRide } = await import("./rides/runtime.mjs");
        if (disposed) return;
        stop = mountRide(element, port, topic);
        if (focusOnMount) {
          element.scrollIntoView({ block: "start" });
          element.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true });
        }
      } catch {
        if (disposed) return;
        element.replaceChildren();
        const notice = document.createElement("p");
        notice.setAttribute("role", "status");
        notice.textContent = "The ride planner couldn’t load. You can still use the port guides.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "gp-chip";
        retry.textContent = "Try again";
        retry.onclick = () => { started = false; void mount(); };
        element.append(notice, retry);
      } finally {
        if (!disposed) element.removeAttribute("aria-busy");
      }
    };
    if (focusOnMount || location.hash === "#ride-planner" || !("IntersectionObserver" in window)) {
      void mount();
    } else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) void mount();
      }, { rootMargin: "450px" });
      observer.observe(element);
    }
    return () => {
      disposed = true;
      releaseTarget?.();
      observer?.disconnect();
      stop?.();
    };
  }, [port, topic, focusOnMount]);

  return <div className="pdg-ride-container">
    <div id="ride-planner" className="pdg-ride-shell" ref={host} aria-busy="true" />
  </div>;
}
