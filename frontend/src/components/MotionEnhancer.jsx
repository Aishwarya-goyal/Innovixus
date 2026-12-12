import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const TILT_SELECTOR = [
  ".hero-title-interactive",
  ".service-showcase-card",
  ".it-value-card",
  ".about-service-card",
  ".about-testimonial-card",
  ".value-card",
  ".team-card",
  ".mission-vision-card",
  ".process-step",
  ".about-approach-step",
  ".tech-card",
  ".project-card",
  ".article-card",
  ".cta-panel",
].join(",");

export function MotionEnhancer() {
  const { pathname } = useLocation();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return undefined;

    // 1. Scroll-driven CSS variables for lightweight parallax
    let scrollRaf = 0;
    const updateScroll = () => {
      scrollRaf = 0;
      const y = window.scrollY || 0;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      document.documentElement.style.setProperty("--scroll-y", `${y}px`);
      document.documentElement.style.setProperty("--scroll-progress", (y / max).toFixed(4));
    };
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // 2. Scroll-triggered entrance animations for headings & sections across all pages
    const animationSelector = [
      "main h1",
      "main h2",
      "main .eyebrow",
      "main .hero-actions",
      "main .cta-panel",
      ...(pathname === "/" ? [
        ".home-page-motion .hero-kicker",
        ".home-page-motion .hero-copy > p",
        ".home-page-motion .section-heading > div > p",
        ".home-page-motion .intro-aside > p",
        ".home-page-motion .technology-band-heading > p",
        ".home-page-motion .it-value-link",
        ".home-page-motion .tech-explore-button",
      ] : []),
      ...(pathname === "/about" ? [
        ".about-page-motion h3",
        ".about-page-motion p",
        ".about-page-motion .text-link",
        ".about-page-motion .about-hero-actions",
        ".about-page-motion .about-hero-caption",
      ] : []),
      ...(pathname === "/services" ? [
        ".services-page-motion .hero-kicker",
        ".services-page-motion .hero-copy > p",
        ".services-page-motion .section-heading > div > p",
        ".services-page-motion h3",
        ".services-page-motion p",
      ] : []),
    ].join(",");
    const animTargets = Array.from(document.querySelectorAll(animationSelector));
    animTargets.forEach((el) => {
      if (!el.classList.contains("fx-animate")) {
        el.classList.add("fx-animate");
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const repeatOnScroll = pathname === "/" || pathname === "/about" || pathname === "/services";
          if (entry.isIntersecting) {
            entry.target.classList.add("fx-in");
            if (!repeatOnScroll) observer.unobserve(entry.target);
          } else if (repeatOnScroll) {
            entry.target.classList.remove("fx-in");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    animTargets.forEach((el) => observer.observe(el));

    // 3. Interactive 3D tilt + pointer spotlight on cards across every page
    const cards = Array.from(document.querySelectorAll(TILT_SELECTOR));
    const cleanups = cards.map((card) => {
      card.classList.add("fx-tilt-card");
      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 9;
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      };
      const onLeave = () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };
      card.addEventListener("pointermove", onMove, { passive: true });
      card.addEventListener("pointerleave", onLeave);
      return () => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      observer.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return (
    <div className="fx-ambient-layer" aria-hidden="true">
      <span className="fx-orb fx-orb-1" />
      <span className="fx-orb fx-orb-2" />
      <span className="fx-orb fx-orb-3" />
    </div>
  );
}
