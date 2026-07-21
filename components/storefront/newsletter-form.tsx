"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { newsletterSignupAction } from "@/app/actions/newsletter";

const initialState = { success: false, error: undefined as string | undefined };

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(newsletterSignupAction, initialState);

  if (state.success) {
    return <p className="text-sm">You&apos;re on the list. Watch your inbox for the next drop.</p>;
  }

  return (
    <form action={formAction} className="flex w-full max-w-md flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input name="name" placeholder="Name" required className="bg-background" />
        <Input name="email" type="email" placeholder="Email" required className="bg-background" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input name="phone" type="tel" placeholder="Phone (optional)" className="bg-background" />
        <Button type="submit" disabled={isPending} className="sm:shrink-0">
          {isPending ? "Signing up..." : "Sign up"}
        </Button>
      </div>
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
