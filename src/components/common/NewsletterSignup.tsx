import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Newsletter capture. There is no backend subscription endpoint yet, so this
 * confirms locally and never pretends a network call happened.
 */
export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (!valid) {
      setStatus("error");
      return;
    }
    setStatus("done");
    setEmail("");
  };

  return (
    <div className="card-surface flex flex-col items-center gap-4 p-8 text-center sm:p-10">
      <h2 className="text-2xl font-bold">Never miss a deal</h2>
      <p className="max-w-lg text-sm text-muted-foreground">
        Get flash sale alerts and new arrival drops straight to your inbox.
      </p>
      <form
        className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
        onSubmit={onSubmit}
        noValidate
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <Input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder="you@example.com"
          aria-invalid={status === "error"}
          aria-describedby="newsletter-status"
        />
        <Button type="submit" className="shrink-0">
          Subscribe
        </Button>
      </form>
      <p id="newsletter-status" aria-live="polite" className="min-h-5 text-sm">
        {status === "error" && (
          <span className="text-destructive">Enter a valid email address.</span>
        )}
        {status === "done" && (
          <span className="inline-flex items-center gap-1.5 text-success">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> You're on the list — deals
            incoming.
          </span>
        )}
      </p>
    </div>
  );
}
