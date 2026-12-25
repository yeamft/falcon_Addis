import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { SetPin } from "@/components/AuthForm";
import { apiClient, getDevicePin } from "@/lib/api-client";
import { cn } from "@/lib/utils";

/** Settings: turn PIN sign-in on this device on, change the PIN, or turn it off. */
export function QuickPinSettings({ userId, className }: { userId: string; className?: string }) {
  const [hasPin, setHasPin] = useState(false);
  const [editing, setEditing] = useState(false);

  // Read after mount: the device's PIN lives in localStorage, which the server render can't see.
  useEffect(() => {
    setHasPin(getDevicePin()?.userId === userId);
  }, [userId, editing]);

  const turnOff = async () => {
    await apiClient.forgetDevicePin();
    setHasPin(false);
    toast.success("PIN sign-in turned off on this device");
  };

  return (
    <section className={className}>
      <p className="text-xs font-semibold uppercase text-muted-foreground">Quick sign-in</p>
      {editing ? (
        <div className="mt-4">
          <SetPin user={{ id: userId }} onDone={() => setEditing(false)} skipLabel="Cancel" />
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-full",
              hasPin ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground",
            )}
          >
            <KeyRound className="h-5 w-5" />
          </span>
          <div className="min-w-48 flex-1">
            <p className="text-sm font-semibold">
              {hasPin ? "PIN is on for this device" : "Sign in with a 4-digit PIN"}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasPin
                ? "After signing out, enter your PIN here instead of your password."
                : "Only works on this device. Other devices still need your password."}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              {hasPin ? "Change PIN" : "Set PIN"}
            </button>
            {hasPin && (
              <button
                type="button"
                onClick={() => void turnOff()}
                className="rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-border hover:bg-secondary"
              >
                Turn off
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
