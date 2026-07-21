import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe subset of the auth config (no DB/bcrypt imports) — this is what
 * middleware.ts uses to gate /admin routes. The full config with the
 * Credentials provider (which needs Postgres + bcrypt, both Node-only)
 * lives in auth.ts and only runs in Route Handlers/Server Actions.
 */
export const edgeAuthConfig: NextAuthConfig = {
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string | undefined;
      }
      return session;
    },
    authorized({ auth, request }) {
      const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
      const isLoginPage = request.nextUrl.pathname === "/admin/login";
      if (isLoginPage) return true;
      if (isAdminRoute) return !!auth?.user;
      return true;
    },
  },
};
