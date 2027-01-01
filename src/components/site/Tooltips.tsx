"use client";

import { useEffect, useRef } from "react";
import { c } from "./kit";

/** One explanation bubble for every element with data-tip: hover, keyboard focus or touch. */
export function Tooltips() {
  const bubble = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = bubble.current;
    if (!node) return;
    const on = c("on");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hide = () => { node.classList.remove(on); clearTimeout(timer); };
    const target = (event: Event) => event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tip]") : null;
    function show(element: HTMLElement) {
      if (!node) return;
      node.textContent = element.dataset.tip ?? "";
      node.classList.add(on);
      const box = element.getBoundingClientRect();
      node.style.left = `${Math.max(8, Math.min(box.left + box.width / 2 - node.offsetWidth / 2, innerWidth - node.offsetWidth - 8))}px`;
      node.style.top = `${box.top - node.offsetHeight - 10 < 8 ? box.bottom + 10 : box.top - node.offsetHeight - 10}px`;
    }
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const element = target(event);
      if (element) show(element); else hide();
    };
    const focus = (event: FocusEvent) => {
      const element = target(event);
      if (element?.matches(":focus-visible")) show(element); else hide();
    };
    const touch = (event: PointerEvent) => {
      const element = event.pointerType === "touch" ? target(event) : null;
      if (!element || element.matches("button, a")) return;
      clearTimeout(timer);
      show(element);
      timer = setTimeout(hide, 2600);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", focus);
    document.addEventListener("pointerup", touch);
    document.addEventListener("click", hide);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("pointerup", touch);
      document.removeEventListener("click", hide);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", hide);
    };
  }, []);
  return <div ref={bubble} className={c("tip")} role="tooltip" />;
}
