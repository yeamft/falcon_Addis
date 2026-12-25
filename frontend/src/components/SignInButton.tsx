import { Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { useSignInLinkClass } from "@/lib/signed-in-hint";
import { cn } from "@/lib/utils";

/** The navbar's "Sign in" button, shown until someone is signed in. */
export function SignInButton({ className }: { className?: string }) {
  const { t } = useI18n();
  const loadingClass = useSignInLinkClass();
  return (
    <Link
      to="/login"
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition hover:brightness-110",
        loadingClass,
        className,
      )}
    >
      <LogIn className="h-4 w-4" /> {t("signIn")}
    </Link>
  );
}
