import { useMotionValue, useMotionValueEvent, type MotionValue } from "framer-motion";
import { useCallback, useEffect, type RefObject } from "react";

/**
 * Moves an element along an SVG path as `progress` (0 to 1) changes.
 *
 * Returns motion values for the element's `left` and `top` (as percentages of the
 * SVG's box) and its `rotate` (degrees, pointing along the path). This only works
 * when the SVG is scaled uniformly, so give its container a fixed aspect ratio
 * that matches the viewBox.
 */
export function usePathRider(
  pathRef: RefObject<SVGPathElement | null>,
  progress: MotionValue<number>,
  viewBoxWidth: number,
  viewBoxHeight: number,
) {
  const left = useMotionValue("0%");
  const top = useMotionValue("0%");
  const rotate = useMotionValue(0);

  const update = useCallback(
    (value: number) => {
      const path = pathRef.current;
      if (!path) return;
      try {
        const total = path.getTotalLength();
        const distance = Math.min(Math.max(value, 0), 1) * total;
        const point = path.getPointAtLength(distance);
        const before = path.getPointAtLength(Math.max(distance - 2, 0));
        const after = path.getPointAtLength(Math.min(distance + 2, total));
        left.set(`${(point.x / viewBoxWidth) * 100}%`);
        top.set(`${(point.y / viewBoxHeight) * 100}%`);
        rotate.set((Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI);
      } catch {
        // The path is not rendered (for example on small screens). Nothing to move.
      }
    },
    [pathRef, left, top, rotate, viewBoxWidth, viewBoxHeight],
  );

  useMotionValueEvent(progress, "change", update);

  useEffect(() => {
    update(progress.get());
  }, [update, progress]);

  return { left, top, rotate };
}
