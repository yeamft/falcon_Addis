import { useState } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";
import { DEMO_CUSTOMER } from "@/lib/api-client";

export function AuthForm() {
  const { signInWithEmail, register } = useAppStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEMO_CUSTOMER.email);
  const [password, setPassword] = useState(DEMO_CUSTOMER.password);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "register") {
        await register(name, email, password);
        toast.success("Account created — welcome!");
      } else {
        await signInWithEmail(email, password);
        toast.success("Signed in");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${mode === "login" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold ${mode === "register" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
        >
          Register
        </button>
      </div>
      {mode === "register" && (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          required
          className="mb-2 w-full rounded-xl bg-secondary px-3 py-2 text-sm outline-none"
        />
      )}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
        className="mb-2 w-full rounded-xl bg-secondary px-3 py-2 text-sm outline-none"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
        minLength={6}
        className="mb-3 w-full rounded-xl bg-secondary px-3 py-2 text-sm outline-none"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {loading ? "Please wait…" : mode === "login" ? "Sign in with API" : "Create account"}
      </button>
      <p className="mt-2 text-center text-[10px] text-muted-foreground">
        Demo: {DEMO_CUSTOMER.email} / {DEMO_CUSTOMER.password}
      </p>
    </form>
  );
}
