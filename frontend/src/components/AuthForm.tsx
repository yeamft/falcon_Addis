import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Calendar, Compass, Eye, EyeOff, Loader2, Store, User } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";
import { DASHBOARD_LABEL, dashboardPathFor } from "@/lib/dashboard-routes";
import type { AppUser } from "@/types/app";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15";

/**
 * One sign-in for every account. The server returns the account's role, and the user is
 * sent to that role's dashboard (unless onSuccess is given). Registering creates a traveler.
 */
export function AuthForm({
  onSuccess,
  footer,
}: { onSuccess?: (user: AppUser) => void; footer?: ReactNode } = {}) {
  const { signInWithEmail, register } = useAppStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const signingIn = mode === "login";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = signingIn
        ? await signInWithEmail(email, password)
        : await register(name, email, password);
      const target = dashboardPathFor(user.role);
      toast.success(
        !signingIn
          ? "Account created — welcome!"
          : user.role === "customer"
            ? `Welcome back, ${user.name.split(" ")[0]}`
            : `Signed in — opening your ${DASHBOARD_LABEL[target].toLowerCase()}`,
      );
      if (onSuccess) onSuccess(user);
      else await navigate({ to: target });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8">
      {!signingIn && (
        <nav aria-label="Account type" className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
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

      <form onSubmit={submit} className="mt-7 space-y-4">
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
              autoComplete="name"
              className={inputClass}
            />
          </div>
        )}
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
            autoComplete="email"
            className={inputClass}
          />
        </div>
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
              minLength={6}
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

      {footer && <div className="mt-6 border-t border-border pt-5 text-center">{footer}</div>}
    </div>
  );
}
