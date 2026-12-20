import type { Ref } from "vue";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

export interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

/**
 * Reusable, SSR-safe scroll-reveal trigger for charts, KPIs, and showcase blocks.
 * Server HTML renders fully visible (`armed = false`); once mounted on the client,
 * elements outside the viewport arm into their pre-animation state and animate in
 * smoothly as the reader scrolls them into view.
 */
export function useScrollReveal(
  targetRef: Ref<HTMLElement | null>,
  options: ScrollRevealOptions = {},
) {
  const armed = ref(false);
  const revealed = ref(false);
  let observer: IntersectionObserver | null = null;
  let rafA: number | null = null;
  let rafB: number | null = null;

  function prefersReducedMotion(): boolean {
    if (!import.meta.client) return true;
    return (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    );
  }

  function clearRafs() {
    if (rafA !== null) {
      window.cancelAnimationFrame(rafA);
      rafA = null;
    }
    if (rafB !== null) {
      window.cancelAnimationFrame(rafB);
      rafB = null;
    }
  }

  function disconnect() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function triggerReveal() {
    clearRafs();
    rafA = window.requestAnimationFrame(() => {
      rafB = window.requestAnimationFrame(() => {
        revealed.value = true;
      });
    });
  }

  function replay() {
    if (!import.meta.client) return;
    if (prefersReducedMotion()) {
      armed.value = false;
      revealed.value = true;
      return;
    }
    clearRafs();
    armed.value = true;
    revealed.value = false;
    // Force a reflow frame before re-enabling transitions so paths and bars redraw from zero.
    triggerReveal();
  }

  onMounted(() => {
    const el = targetRef.value;
    if (!el) return;

    if (prefersReducedMotion()) {
      armed.value = false;
      revealed.value = true;
      return;
    }

    const rect = el.getBoundingClientRect();
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    const isVisibleNow = rect.top < viewH * 0.92 && rect.bottom > 0;

    if (isVisibleNow) {
      armed.value = true;
      revealed.value = false;
      triggerReveal();
      return;
    }

    armed.value = true;
    revealed.value = false;

    if (typeof IntersectionObserver === "undefined") {
      triggerReveal();
      return;
    }

    const once = options.once ?? true;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealed.value = true;
            if (once) disconnect();
          } else if (!once) {
            revealed.value = false;
          }
        }
      },
      {
        threshold: options.threshold ?? 0.2,
        rootMargin: options.rootMargin ?? "0px 0px -48px 0px",
      },
    );
    observer.observe(el);
  });

  onBeforeUnmount(() => {
    clearRafs();
    disconnect();
  });

  return { armed, revealed, replay };
}

export interface AnimatedNumberOptions {
  duration?: number;
  decimals?: number;
}

/**
 * Eases a numeric readout from 0 to `target` when `active` becomes true.
 * Returns the final value during SSR and when reduced motion is preferred.
 */
export function useAnimatedNumber(
  target: number | Ref<number>,
  active: Ref<boolean>,
  options: AnimatedNumberOptions = {},
) {
  const getTarget = () => (typeof target === "number" ? target : target.value);
  const decimals = options.decimals ?? 0;
  const duration = options.duration ?? 920;

  const displayValue = ref<string>(formatFixed(getTarget(), decimals));
  let rafId: number | null = null;

  function formatFixed(val: number, d: number): string {
    return val.toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function runAnimation() {
    stop();
    const end = getTarget();
    if (
      !import.meta.client ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      displayValue.value = formatFixed(end, decimals);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      displayValue.value = formatFixed(end * eased, decimals);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        displayValue.value = formatFixed(end, decimals);
        rafId = null;
      }
    };
    displayValue.value = formatFixed(0, decimals);
    rafId = window.requestAnimationFrame(tick);
  }

  watch(
    [active, () => getTarget()],
    ([isActive]) => {
      if (!import.meta.client) return;
      if (isActive) {
        runAnimation();
      }
    },
    { flush: "post" },
  );

  onBeforeUnmount(stop);

  return displayValue;
}
