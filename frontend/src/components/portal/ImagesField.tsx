import { useEffect, useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { LazyImage } from "@/components/ui/lazy-image";

const MAX_IMAGES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Upload and arrange a listing's images. The first image is the cover; any other can be
 * made the cover or removed.
 */
export function ImagesField({
  images,
  onChange,
  onBusyChange,
}: {
  images: string[];
  onChange: (images: string[] | ((prev: string[]) => string[])) => void;
  /** Told when uploads start and finish, so the form can wait before saving. */
  onBusyChange?: (busy: boolean) => void;
}) {
  const [uploading, setUploading] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => onBusyChange?.(uploading > 0), [uploading, onBusyChange]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = MAX_IMAGES - images.length;
    if (files.length > room) toast.error(`Up to ${MAX_IMAGES} images`);
    for (const file of [...files].slice(0, room)) {
      if (!TYPES.includes(file.type)) {
        toast.error(`${file.name}: use a JPEG, PNG or WebP image`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is larger than 5 MB`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const { url } = await apiClient.uploadImage(file);
        onChange((list) => [...list, url].slice(0, MAX_IMAGES));
      } catch (err) {
        toast.error(err instanceof Error ? `${file.name}: ${err.message}` : "Upload failed");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.map((url, i) => (
          <figure
            key={url}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted"
          >
            <LazyImage src={url} alt="" className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
                Cover
              </span>
            )}
            <div className="absolute top-1.5 right-1.5 flex gap-1 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              {i > 0 && (
                <IconButton
                  label="Make cover"
                  onClick={() => onChange((l) => [url, ...l.filter((u) => u !== url)])}
                >
                  <Star className="h-3.5 w-3.5" />
                </IconButton>
              )}
              <IconButton
                label="Remove image"
                onClick={() => onChange((l) => l.filter((u) => u !== url))}
              >
                <X className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          </figure>
        ))}
        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading > 0}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
          >
            {uploading > 0 ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            {uploading > 0 ? "Uploading…" : "Upload images"}
          </button>
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept={TYPES.join(",")}
        multiple
        hidden
        onChange={(e) => {
          void upload(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="text-xs text-muted-foreground">
        JPEG, PNG or WebP, up to 5 MB each, {MAX_IMAGES} at most.
      </p>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-7 w-7 place-items-center rounded-md bg-black/70 text-white hover:bg-black/85"
    >
      {children}
    </button>
  );
}
