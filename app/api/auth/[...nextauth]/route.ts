import NextAuth, { type AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Lazy Supabase service-role client. We do not construct it at module scope so
 * that the route can be built and rendered even when env vars are missing —
 * NextAuth itself remains usable as a JWT-only sign-in path in that case.
 */
let cachedSupabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient | null {
  if (cachedSupabase) return cachedSupabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  cachedSupabase = createClient(url, key);
  return cachedSupabase;
}

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

export const authOptions: AuthOptions = {
  providers: [
    ...(googleId && googleSecret
      ? [GoogleProvider({ clientId: googleId, clientSecret: googleSecret })]
      : []),
    ...(process.env.EMAIL_SERVER_HOST && process.env.EMAIL_SERVER_PORT && process.env.EMAIL_FROM
      ? [
          EmailProvider({
            server: {
              host: process.env.EMAIL_SERVER_HOST,
              port: parseInt(process.env.EMAIL_SERVER_PORT, 10),
              auth: {
                user: process.env.EMAIL_SERVER_USER,
                pass: process.env.EMAIL_SERVER_PASSWORD,
              },
            },
            from: process.env.EMAIL_FROM,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      const supabase = getSupabase();
      if (!supabase) return true; // Sign-in still works without DB persistence.

      const { data: existingUser } = await supabase
        .from("users")
        .select("*")
        .eq("email", user.email)
        .single();

      if (!existingUser) {
        await supabase.from("users").insert({
          email: user.email,
          name: user.name,
          subscription_status: "free",
        });
      }
      return true;
    },
    async session({ session }) {
      if (!session.user?.email) return session;
      const supabase = getSupabase();
      if (!supabase) return session;

      const { data: userData } = await supabase
        .from("users")
        .select("subscription_status, id")
        .eq("email", session.user.email)
        .single();

      if (userData) {
        session.user.id = userData.id;
        session.user.subscriptionStatus = userData.subscription_status;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
