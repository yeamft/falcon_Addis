/**
 * Public ticket page data. The 12-character code is the secret (about 59 bits), so anyone
 * holding the link or QR can see the ticket, as with a paper ticket; nothing else is shown.
 */
import { Router } from "express";
import { notFound } from "../lib/errors";
import { trackLimiter } from "../middleware/rate-limit";
import { salesRepo } from "../repositories";

const router = Router();

router.get("/:code", trackLimiter, async (req, res) => {
  const code = String(req.params.code);
  if (!/^[A-Za-z0-9]{6,20}$/.test(code)) throw notFound("Ticket");
  const found = await salesRepo.findTicket(code);
  if (!found) throw notFound("Ticket");
  const { ticket, order, event } = found;
  res.json({
    ticket: {
      code: ticket.code,
      ticketTypeName: ticket.ticketTypeName,
      waveName: ticket.waveName,
      price: ticket.price,
      status: order.status === "refunded" ? "void" : ticket.status,
      checkedInAt: ticket.checkedInAt,
      holder: order.buyerName,
      orderNumber: order.number,
      currency: order.currency,
    },
    event,
  });
});

export default router;
