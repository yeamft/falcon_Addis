import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type LazyImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "loading"> & {
  /**
   * For images in view when the page opens (heroes, the first slide): load at once and early.
   * Everything else waits until it's about to scroll into view.
   */
  eager?: boolean;
};

/**
 * An image that loads lazily and shows a pulsing placeholder in its place until it arrives,
 * then fades in. Size it with className as you would an <img>.
 */
export function LazyImage({
  eager = false,
  className,
  onLoad,
  onError,
  alt = "",
  ...props
}: LazyImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");

  // A cached image can finish before React attaches onLoad (e.g. during hydration).
  useEffect(() => {
    const img = ref.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? "loaded" : "failed");
  }, [props.src]);

  // A new picture in the same element (a gallery) starts loading again.
  const [src, setSrc] = useState(props.src);
  if (src !== props.src) {
    setSrc(props.src);
    setState("loading");
  }

  return (
    <img
      {...props}
      ref={ref}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      // React 19 passes fetchPriority through to the DOM attribute.
      fetchPriority={eager ? "high" : undefined}
      onLoad={(e) => {
        setState("loaded");
        onLoad?.(e);
      }}
      onError={(e) => {
        setState("failed");
        onError?.(e);
      }}
      className={cn(
        "bg-muted",
        state === "loading" && "animate-pulse",
        // Hide the browser's broken-image icon; the muted box stays as a quiet placeholder.
        state === "failed" && "text-transparent",
        className,
      )}
    />
  );
}
