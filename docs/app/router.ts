import { useEffect, useState } from "react";

/** Hash routes (#/button), so the static build works on any host without rewrites. */
export function currentSlug(): string {
  if (typeof window === "undefined") return "";
  return window.location.hash.replace(/^#\/?/, "").split(/[?#]/)[0] ?? "";
}

export const href = (slug: string) => `#/${slug}`;

export function useSlug(): string {
  const [slug, setSlug] = useState(currentSlug);
  useEffect(() => {
    const onChange = () => setSlug(currentSlug());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return slug;
}
