import { onBeforeUnmount, ref, type Ref } from "vue";

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

/**
 * Liquid-glass pointer response.
 *
 * Writes --glass-x / --glass-y / --glass-o straight to the host element
 * instead of going through reactive state, so the spring can run at
 * 60fps without re-rendering the component on every frame.
 */
export function useLiquidGlass(target: Ref<HTMLElement | null>, ease = 0.16) {
  const isPressed = ref(false);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const goal = { x: 50, y: 50, o: 0 };
  const current = { ...goal };
  let frame = 0;

  const paint = () => {
    const node = target.value;
    if (!node) return;
    node.style.setProperty("--glass-x", `${current.x.toFixed(2)}%`);
    node.style.setProperty("--glass-y", `${current.y.toFixed(2)}%`);
    node.style.setProperty("--glass-o", current.o.toFixed(3));
  };

  const step = () => {
    let moving = false;

    (["x", "y", "o"] as const).forEach((key) => {
      const delta = goal[key] - current[key];
      if (Math.abs(delta) > 0.001) moving = true;
      current[key] += delta * ease;
    });

    paint();
    frame = moving ? requestAnimationFrame(step) : 0;
  };

  const schedule = () => {
    if (prefersReducedMotion) {
      Object.assign(current, goal);
      paint();
      return;
    }
    if (!frame) frame = requestAnimationFrame(step);
  };

  const track = (event: PointerEvent) => {
    const rect = target.value?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;

    goal.x = clamp(((event.clientX - rect.left) / rect.width) * 100);
    goal.y = clamp(((event.clientY - rect.top) / rect.height) * 100);
    goal.o = 1;
    schedule();
  };

  const handlers = {
    pointerenter: track,
    pointermove: track,
    pointerleave: () => {
      goal.o = 0;
      isPressed.value = false;
      schedule();
    },
    pointerdown: (event: PointerEvent) => {
      isPressed.value = true;
      track(event);
    },
    pointerup: () => {
      isPressed.value = false;
    },
    pointercancel: () => {
      isPressed.value = false;
    },
  };

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame);
  });

  return { isPressed, handlers };
}
