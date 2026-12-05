import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Jump to the top on route change, or to the #anchor when the link has one. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Wait a tick so the new page has rendered the target element.
    const timer = window.setTimeout(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}
