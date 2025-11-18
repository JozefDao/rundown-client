import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verifyUser } from "@/lib/users";

export const authConfig = {
  providers: [
    Credentials({
      name: "Prihlásenie",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Heslo", type: "password" },
      },
      async authorize(credentials) {
        // credentials môže byť undefined a polia sú typu unknown, preto si ich najprv vytiahneme a zúžime typ
        const email = credentials?.email;
        const password = credentials?.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        // Tu už sú email a password určite stringy
        const user = await verifyUser(email, password);
        if (!user) return null;

        // čo pôjde do session.user
        return {
          id: String(user.id), // keby sme mali id number, radšej ho pretypujeme na string
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
