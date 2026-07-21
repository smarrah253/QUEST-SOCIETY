"use server";

import { z } from "zod";
import { db } from "@/lib/db/client";
import { newsletterSignups } from "@/lib/db/schema";
import { sql } from "drizzle-orm";

const newsletterSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
});

export async function newsletterSignupAction(
  _prevState: { success: boolean; error?: string },
  formData: FormData,
): Promise<{ success: boolean; error?: string }> {
  const parsed = newsletterSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
  });

  if (!parsed.success) {
    return { success: false, error: "Please enter a valid name and email." };
  }

  await db
    .insert(newsletterSignups)
    .values({ ...parsed.data, source: "homepage" })
    .onConflictDoUpdate({
      target: newsletterSignups.email,
      set: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        unsubscribedAt: sql`NULL`,
      },
    });

  return { success: true };
}
