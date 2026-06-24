import { useEffect, useRef, useState } from "react";

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const move = (e: MouseEvent) => {
      if (!ref.current) return;
      ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };

    const enter = () => setHovered(true);
    const leave = () => setHovered(false);

    document.addEventListener("mousemove", move, { passive: true });

    const attach = () => {
      document.querySelectorAll("a, button, input, select, textarea, [role='button'], label").forEach(el => {
        el.addEventListener("mouseenter", enter);
        el.addEventListener("mouseleave", leave);
      });
    };

    attach();
    const obs = new MutationObserver(attach);
    obs.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener("mousemove", move);
      obs.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={ref}
        className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:block"
        style={{
          width: hovered ? 10 : 6,
          height: hovered ? 10 : 6,
          borderRadius: "50%",
          background: "white",
          marginLeft: hovered ? -5 : -3,
          marginTop: hovered ? -5 : -3,
          transition: "width 0.15s, height 0.15s, margin 0.15s, opacity 0.15s",
          opacity: 0.9,
          willChange: "transform",
        }}
      />
      <style>{`@media (pointer: fine) { *, *::before, *::after { cursor: none !important; } }`}</style>
    </>
  );
}
