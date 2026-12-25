import { useCallback, useEffect, useState } from "react";

/**
 * The open section of a dashboard, kept in the URL hash (e.g. /dashboard#account) so a
 * section can be linked to and survives a reload. Unknown hashes fall back to the first one.
 */
export function useHashSection(sections: readonly string[]) {
  const [active, setActive] = useState(sections[0]);
  const key = sections.join("|");

  // Read the hash after mount: the server render can't see it.
  useEffect(() => {
    const read = () => {
      const h = window.location.hash;
      if (key.split("|").includes(h)) setActive(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [key]);

  // Drops any ?search too, so switching section closes what was open in the last one.
  const go = useCallback((href: string) => {
    setActive(href);
    window.history.replaceState(null, "", window.location.pathname + href);
  }, []);

  return [active, go] as const;
}
