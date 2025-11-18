import crypto from "crypto";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  favoriteSport?: string;
  createdAt: string;
};

// jednoduché "in-memory" úložisko
const users: AppUser[] = [];

// nájde nám používateľa podľa emailu
export async function findUserByEmail(email: string): Promise<AppUser | null> {
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  return user ?? null;
}

// používa NextAuth.credentials (authorize)
export async function verifyUser(
  email: string,
  password: string
): Promise<AppUser | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  if (user.password !== password) return null;
  return user;
}

// vytvorí nám nového používateľa (volá /api/register)
export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  favoriteSport?: string;
}): Promise<AppUser> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new Error("User already exists");
  }

  const user: AppUser = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email.toLowerCase(),
    password: input.password,
    favoriteSport: input.favoriteSport,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  return user;
}
