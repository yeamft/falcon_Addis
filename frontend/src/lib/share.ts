import { toast } from "sonner";

export async function sharePlace(name: string, tagline: string) {
  const url = typeof window !== "undefined" ? window.location.href : "";
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: name, text: tagline, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard");
  } catch {
    toast.error("Could not share");
  }
}

export function shareWhatsApp(text: string, url: string) {
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
}

export function shareTelegram(text: string, url: string) {
  window.open(
    `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    "_blank",
  );
}
