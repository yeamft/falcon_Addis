import { useLayoutEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Calendar,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { PIN_LENGTH, PinInput } from "@/components/PinInput";
import { useAppStore } from "@/hooks/use-app-store";
import { apiClient, ApiError, getDevicePin, type DevicePin } from "@/lib/api-client";
import { DASHBOARD_LABEL, dashboardPathFor } from "@/lib/dashboard-routes";
import { cn } from "@/lib/utils";
import type { AppUser } from "@/types/app";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";

/** Mirrors the server's rule, so the user hears about it before sending. */
function isGuessablePin(pin: string) {
  if (/^(\d)\1{3}$/.test(pin)) return true;
  const steps = [1, 2, 3].map((i) => Number(pin[i]) - Number(pin[i - 1]));
  return steps.every((d) => d === 1) || steps.every((d) => d === -1);
}

const message = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

type LoginMethod = "phone" | "email";

type Stage =
  | { kind: "unlock"; device: DevicePin }
  /** `edit` is the field to start in, when it was opened from the PIN screen to change it. */
  | { kind: "form"; edit?: LoginMethod }
  | { kind: "set-pin"; user: AppUser; created: boolean };

/**
 * One sign-in for every account. Travelers sign up with an email and a phone number, then sign
 * in with either; a device that set a PIN signs in with just the PIN. The server returns the
 * account's role, and the user is sent to that role's dashboard (unless onSuccess is given).
 */
export function AuthForm({
  onSuccess,
  onAuthStart,
  footer,
}: {
  onSuccess?: (user: AppUser) => void;
  /**
   * Called when a sign-in starts here. A page that leaves once someone is signed in should
   * wait after this, so the PIN step can show before it moves on.
   */
  onAuthStart?: () => void;
  footer?: ReactNode;
} = {}) {
  // Null until mounted: the device's PIN is in localStorage, which the server render can't
  // see. Reading it before paint avoids both a hydration mismatch and a flash of the form.
  const [stage, setStage] = useState<Stage | null>(null);
  useLayoutEffect(() => {
    const device = getDevicePin();
    setStage(device ? { kind: "unlock", device } : { kind: "form" });
  }, []);
  const navigate = useNavigate();

  const finish = async (user: AppUser, created: boolean) => {
    const target = dashboardPathFor(user.role);
    toast.success(
      created
        ? "Account created — welcome!"
        : user.role === "customer"
          ? `Welcome back, ${user.name.split(" ")[0]}`
          : `Signed in — opening your ${DASHBOARD_LABEL[target].toLowerCase()}`,
    );
    if (onSuccess) onSuccess(user);
    else await navigate({ to: target });
  };

  const backToPin = () => {
    const device = getDevicePin();
    if (device) setStage({ kind: "unlock", device });
  };

  /** After a password sign-in, offer a PIN unless this device already has one for the user. */
  const signedIn = (user: AppUser, created: boolean) => {
    if (getDevicePin()?.userId === user.id) void finish(user, created);
    else setStage({ kind: "set-pin", user, created });
  };

  return (
    <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8">
      {stage?.kind === "unlock" && (
        <UnlockWithPin
          device={stage.device}
          onStart={onAuthStart}
          onUnlocked={(user) => void finish(user, false)}
          onUsePassword={() => setStage({ kind: "form" })}
          onEditLogin={(edit) => setStage({ kind: "form", edit })}
        />
      )}
      {stage?.kind === "form" && (
        <PasswordForm
          edit={stage.edit}
          onStart={onAuthStart}
          onSignedIn={signedIn}
          onUsePin={getDevicePin() ? backToPin : undefined}
        />
      )}
      {stage?.kind === "set-pin" && (
        <SetPin user={stage.user} onDone={() => void finish(stage.user, stage.created)} />
      )}
      {footer && <div className="mt-6 border-t border-border pt-5 text-center">{footer}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PIN sign-in on a device that set one                                 */
/* ------------------------------------------------------------------ */

function UnlockWithPin({
  device,
  onStart,
  onUnlocked,
  onUsePassword,
  onEditLogin,
}: {
  device: DevicePin;
  onStart?: () => void;
  onUnlocked: (user: AppUser) => void;
  onUsePassword: () => void;
  /** Sign in with another number (or email); the PIN only works for this account. */
  onEditLogin: (method: LoginMethod) => void;
}) {
  const { unlockWithPin } = useAppStore();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (value: string) => {
    onStart?.();
    setBusy(true);
    setError(null);
    try {
      onUnlocked(await unlockWithPin(value));
    } catch (err) {
      setPin("");
      if (
        err instanceof ApiError &&
        (err.code === "pin_device_unknown" || err.code === "pin_locked")
      ) {
        toast.error(err.message);
        onUsePassword();
        return;
      }
      setError(message(err, "Couldn't sign in. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const forget = () => {
    void apiClient.forgetDevicePin(device);
    onUsePassword();
  };

  const first = device.name.split(" ")[0];
  const method: LoginMethod = device.hint?.includes("@") ? "email" : "phone";
  return (
    <div className="flex flex-col items-center text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
        {first.charAt(0).toUpperCase()}
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">Welcome back, {first}</h1>
      {device.hint && (
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          {device.hint}
          <button
            type="button"
            onClick={() => onEditLogin(method)}
            aria-label={method === "phone" ? "Edit phone number" : "Edit email"}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-primary hover:bg-primary/10"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit
          </button>
        </p>
      )}
      <p className="mt-6 mb-3 text-sm font-medium">Enter your {PIN_LENGTH}-digit PIN</p>
      <PinInput
        label="PIN"
        value={pin}
        onChange={(v) => {
          setPin(v);
          setError(null);
        }}
        onComplete={(v) => void submit(v)}
        disabled={busy}
        invalid={Boolean(error)}
        autoFocus
      />
      <p className="mt-3 min-h-5 text-sm text-red-600" role="alert">
        {busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin text-muted-foreground" /> : error}
      </p>
      <button
        type="button"
        onClick={onUsePassword}
        className="mt-4 text-sm font-semibold text-primary hover:underline"
      >
        Sign in with password instead
      </button>
      <button
        type="button"
        onClick={forget}
        className="mt-2 text-sm text-muted-foreground hover:text-foreground"
      >
        Not {first}? Remove this account from this device
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phone or email with a password                                       */
/* ------------------------------------------------------------------ */

function PasswordForm({
  edit,
  onStart,
  onSignedIn,
  onUsePin,
}: {
  edit?: LoginMethod;
  onStart?: () => void;
  onSignedIn: (user: AppUser, created: boolean) => void;
  /** Goes back to the PIN screen; missing when this device has no PIN. */
  onUsePin?: () => void;
}) {
  const { signInWithEmail, register, signInWithPhone, registerWithPhone } = useAppStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [method, setMethod] = useState<LoginMethod>(edit ?? "phone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const signingIn = mode === "login";

  const signIn = () =>
    method === "phone" ? signInWithPhone(phone, password) : signInWithEmail(email, password);

  /** The phone can be left out: only Ethiopian mobiles are accepted, and visitors may not have one. */
  const createAccount = () =>
    phone.trim()
      ? registerWithPhone(name, phone, email, password)
      : register(name, email, password);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    onStart?.();
    setLoading(true);
    try {
      onSignedIn(await (signingIn ? signIn() : createAccount()), !signingIn);
    } catch (err) {
      toast.error(message(err, "Sign in failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!signingIn && (
        <nav
          aria-label="Account type"
          className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
        >
          <span
            aria-current="page"
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg bg-card text-sm font-semibold shadow-sm"
          >
            <User className="h-4 w-4" /> Traveler
          </span>
          <Link
            to="/business-register"
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-muted-foreground transition hover:text-foreground"
          >
            <Store className="h-4 w-4" /> Business
          </Link>
          <Link
            to="/organizer-register"
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-muted-foreground transition hover:text-foreground"
          >
            <Calendar className="h-4 w-4" /> Organizer
          </Link>
        </nav>
      )}
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Compass className="h-6 w-6" strokeWidth={2.25} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">
          {signingIn ? "Sign in" : "Create account"}
        </h1>
      </div>

      {signingIn && (
        <div
          role="tablist"
          aria-label="Sign in with"
          className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
        >
          {(
            [
              { id: "phone", label: "Phone", icon: Phone },
              { id: "email", label: "Email", icon: Mail },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={method === m.id}
              onClick={() => setMethod(m.id)}
              className={cn(
                "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition",
                method === m.id
                  ? "bg-card shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <m.icon className="h-4 w-4" /> {m.label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4">
        {!signingIn && (
          <div>
            <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium">
              Name
            </label>
            <input
              id="auth-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              autoComplete="name"
              className={inputClass}
            />
          </div>
        )}
        {(!signingIn || method === "email") && (
          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus={edit === "email"}
              autoComplete="email"
              className={inputClass}
            />
          </div>
        )}
        {(!signingIn || method === "phone") && (
          <div>
            <label htmlFor="auth-phone" className="mb-1.5 block text-sm font-medium">
              Phone number
            </label>
            <input
              id="auth-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required={signingIn}
              autoFocus={edit === "phone"}
              autoComplete="tel"
              placeholder="0911 234 567"
              aria-describedby={signingIn ? undefined : "auth-phone-hint"}
              className={inputClass}
            />
            {!signingIn && (
              <p id="auth-phone-hint" className="mt-1.5 text-xs text-muted-foreground">
                No Ethiopian number? Leave this blank and sign in with your email.
              </p>
            )}
          </div>
        )}
        <div>
          <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={signingIn ? 1 : 8}
              autoComplete={signingIn ? "current-password" : "new-password"}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {!signingIn && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              At least 8 characters. You'll only need it on a new device.
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Please wait…" : signingIn ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {signingIn ? "No account?" : "Have an account?"}{" "}
        <button
          type="button"
          onClick={() => setMode(signingIn ? "register" : "login")}
          className="font-semibold text-primary hover:underline"
        >
          {signingIn ? "Create an account" : "Sign in"}
        </button>
      </p>
      {signingIn && onUsePin && (
        <button
          type="button"
          onClick={onUsePin}
          className="mt-2 w-full text-center text-sm text-muted-foreground hover:text-foreground"
        >
          Use your PIN instead
        </button>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Offer a PIN after signing in with a password                         */
/* ------------------------------------------------------------------ */

export function SetPin({
  user,
  onDone,
  skipLabel = "Skip for now",
}: {
  user: Pick<AppUser, "id">;
  onDone: () => void;
  skipLabel?: string;
}) {
  const [first, setFirst] = useState("");
  const [confirm, setConfirm] = useState("");
  const [step, setStep] = useState<"choose" | "confirm">("choose");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const choose = (pin: string) => {
    if (isGuessablePin(pin)) {
      setError("Too easy to guess. Avoid 1111 or 1234.");
      setFirst("");
      return;
    }
    setError(null);
    setStep("confirm");
  };

  const save = async (pin: string) => {
    if (pin !== first) {
      setError("The PINs didn't match. Try again.");
      setFirst("");
      setConfirm("");
      setStep("choose");
      return;
    }
    setBusy(true);
    try {
      await apiClient.setDevicePin(pin, user.id);
      toast.success("PIN set. Next time, just enter your PIN on this device.");
      onDone();
    } catch (err) {
      setError(message(err, "Couldn't set the PIN. Please try again."));
      setFirst("");
      setConfirm("");
      setStep("choose");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ShieldCheck className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">
        {step === "choose" ? "Set a quick PIN" : "Enter it again"}
      </h1>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {step === "choose"
          ? `Next time on this device, sign in with ${PIN_LENGTH} digits instead of your password.`
          : "To make sure you typed what you meant."}
      </p>
      <div className="mt-6">
        {step === "choose" ? (
          <PinInput
            key="choose"
            label="New PIN"
            value={first}
            onChange={(v) => {
              setFirst(v);
              setError(null);
            }}
            onComplete={choose}
            invalid={Boolean(error)}
            autoFocus
          />
        ) : (
          <PinInput
            key="confirm"
            label="Confirm PIN"
            value={confirm}
            onChange={setConfirm}
            onComplete={(v) => void save(v)}
            disabled={busy}
            autoFocus
          />
        )}
      </div>
      <p className="mt-3 min-h-5 text-sm text-red-600" role="alert">
        {busy ? <Loader2 className="mx-auto h-4 w-4 animate-spin text-muted-foreground" /> : error}
      </p>
      <button
        type="button"
        onClick={onDone}
        disabled={busy}
        className="mt-4 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        {skipLabel}
      </button>
    </div>
  );
}
