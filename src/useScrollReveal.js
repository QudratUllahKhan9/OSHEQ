import { useEffect } from "react";

/* Adds data-reveal to the common block elements and reveals them as they
   enter the viewport. No layout shift: elements start only 22px lower. */
export default function useScrollReveal() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sel = ".qual-card,.program-card,.category-card,.news-card,.testimonial-card,.benefit-card,.section-heading,.stats-section,.faqs-section";
    const nodes = Array.from(document.querySelectorAll(sel));
    if (reduce || !("IntersectionObserver" in window)) return undefined;

    nodes.forEach((n, i) => {
      n.setAttribute("data-reveal", "");
      n.style.transitionDelay = `${Math.min(i, 6) * 55}ms`;
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
}
