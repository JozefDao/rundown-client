import { NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/users";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, favoriteSport } = body as {
      name?: string;
      email?: string;
      password?: string;
      favoriteSport?: string;
    };

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Chýbajú povinné polia." },
        { status: 400 }
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "Používateľ s týmto emailom už existuje." },
        { status: 409 }
      );
    }

    const user = await createUser({
      name,
      email,
      password,
      favoriteSport: favoriteSport ?? "",
    });

    return NextResponse.json(
      { ok: true, user: { id: user.id, email: user.email, name: user.name } },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Interná chyba pri registrácii." },
      { status: 500 }
    );
  }
}
