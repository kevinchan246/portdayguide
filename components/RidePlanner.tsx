"use client";

import { useEffect, useRef } from "react";
import "./rides/runtime.css";

export function RidePlanner({ port, topic = "", focusOnMount = false }: {
  port: string;
  topic?: string;
  focusOnMount?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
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
      observer?.disconnect();
      stop?.();
    };
  }, [port, topic, focusOnMount]);

  return <div className="pdg-ride-container">
    <div id="ride-planner" className="pdg-ride-shell" ref={host} aria-busy="true" />
  </div>;
}
