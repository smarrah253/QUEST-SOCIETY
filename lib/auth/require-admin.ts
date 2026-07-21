import "server-only";
import { auth } from "@/auth";

/**
 * Call at the top of every admin Server Action / Route Handler. Middleware
 * already blocks page navigation to /admin/*, but Server Actions can be
 * invoked directly, so mutations need their own session check too.
 */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}
