import express, { Router } from "express";
import { env } from "../config/env";
import { badRequest } from "../lib/errors";
import { saveImage, type ImageExtension } from "../lib/storage";
import { requireAuth, requireRole } from "../middleware/auth";
import { writeLimiter } from "../middleware/rate-limit";

export { UPLOAD_DIR } from "../lib/storage";
const MAX_BYTES = 5 * 1024 * 1024;

/** Detects the image type from its first bytes, so a renamed file can't pass as an image. */
function imageExtension(buf: Buffer): ImageExtension | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

const router = Router();

/**
 * Upload one image as the raw request body (Content-Type: image/jpeg, image/png or
 * image/webp; at most 5 MB). Returns its URL. Stored in Supabase Storage when it's configured,
 * otherwise on this server's disk under UPLOAD_DIR (see lib/storage.ts).
 */
router.post(
  "/",
  requireAuth,
  requireRole("admin", "business", "organizer", "scout"),
  writeLimiter,
  express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: MAX_BYTES }),
  async (req, res) => {
    const body = req.body as unknown;
    if (!Buffer.isBuffer(body) || body.length === 0) {
      throw badRequest("Send a JPEG, PNG or WebP image as the request body");
    }
    const ext = imageExtension(body);
    if (!ext) throw badRequest("That file isn't a JPEG, PNG or WebP image");
    const origin = env.PUBLIC_URL || `${req.protocol}://${req.get("host")}`;
    res.status(201).json(await saveImage(body, ext, origin));
  },
);

export default router;
