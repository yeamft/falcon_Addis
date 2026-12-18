import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ReviewableSubmission {
  title: string;
  note: string;
  reward: number;
  placeName?: string;
}

/**
 * Full view of a scout's submission, to approve it (pays the reward) or send it back with
 * a reason the scout sees in their notifications.
 */
export function SubmissionReviewDialog({
  submission,
  canReject,
  busy,
  onClose,
  onApprove,
  onReject,
}: {
  submission: ReviewableSubmission | null;
  canReject: boolean;
  busy: boolean;
  onClose: () => void;
  onApprove: () => Promise<void>;
  onReject: (note: string) => Promise<void>;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  // Start fresh each time a submission opens.
  useEffect(() => {
    setRejecting(false);
    setReason("");
    setAction(null);
  }, [submission]);

  const run = async (kind: "approve" | "reject") => {
    setAction(kind);
    try {
      await (kind === "approve" ? onApprove() : onReject(reason.trim()));
    } finally {
      setAction(null);
    }
  };

  return (
    <Dialog open={submission !== null} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Review submission</DialogTitle>
          <DialogDescription>{submission?.title}</DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Place</dt>
            <dd className="mt-0.5 font-medium">{submission?.placeName ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Reward</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{submission?.reward} ETB</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Scout's findings</dt>
            <dd className="mt-1 whitespace-pre-wrap rounded-md bg-muted/50 p-3 leading-relaxed">
              {submission?.note}
            </dd>
          </div>
        </dl>

        {rejecting && (
          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">
              What should the scout fix?{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="reject-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              autoFocus
              placeholder="e.g. The photo doesn't show the entrance sign."
            />
            <p className="text-xs text-muted-foreground">
              The bounty goes back to the scout so they can submit again.
            </p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          {rejecting ? (
            <>
              <Button variant="outline" onClick={() => setRejecting(false)} disabled={busy}>
                Back
              </Button>
              <Button
                onClick={() => void run("reject")}
                disabled={busy}
                className="bg-[#c63a28] text-white hover:bg-[#d9533f]"
              >
                {action === "reject" && <Loader2 className="h-4 w-4 animate-spin" />}
                Send back to scout
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setRejecting(true)}
                disabled={busy || !canReject}
                title={canReject ? undefined : "Rejecting needs the API to be online"}
              >
                Reject…
              </Button>
              <Button onClick={() => void run("approve")} disabled={busy}>
                {action === "approve" && <Loader2 className="h-4 w-4 animate-spin" />}
                Approve · {submission?.reward} ETB
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
