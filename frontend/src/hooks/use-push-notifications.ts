import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isPushOn, needsHomeScreen, pushSupported, turnPushOff, turnPushOn } from "@/lib/push";

/** The "Push notifications" switch: on means this browser receives the user's notifications. */
export function usePushNotifications(userId: string | undefined) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  // Known only in the browser, so set after mount to match the server's render.
  const [hint, setHint] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    let active = true;
    setSupported(pushSupported());
    if (needsHomeScreen()) setHint("Add this site to your Home Screen to get notifications");
    else if (!pushSupported()) setHint("This browser doesn't support notifications");
    else if (Notification.permission === "denied")
      setHint("Blocked: allow notifications for this site in your browser settings");
    if (userId) {
      isPushOn(userId)
        .then((value) => active && setOn(value))
        .catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [userId]);

  const toggle = async (next: boolean) => {
    if (!userId || busy) return;
    setBusy(true);
    try {
      if (next) await turnPushOn(userId);
      else await turnPushOff();
      setOn(next);
      setHint(null);
      toast.success(
        next ? "Notifications are on for this device" : "Notifications are off for this device",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't change notifications");
    } finally {
      setBusy(false);
    }
  };

  return { on, busy, hint, disabled: busy || !supported, toggle };
}
