import { t as toast } from "../_libs/sonner.mjs";
async function sharePlace(name, tagline) {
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
function shareWhatsApp(text, url) {
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank");
}
function shareTelegram(text, url) {
  window.open(
    `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    "_blank"
  );
}
export {
  shareTelegram as a,
  shareWhatsApp as b,
  sharePlace as s
};
