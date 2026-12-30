import { cookies } from "next/headers";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { serializeDoc } from "@/lib/firestore";

export const SESSION_COOKIE_NAME = "edith_session";
export const SESSION_EXPIRES_IN_MS = 1000 * 60 * 60 * 24 * 5; // 5 days

export async function getSession() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionCookie) return null;

    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie,
      true
    );

    return {
      userId: decoded.uid,
      email: decoded.email || "",
      name: decoded.name || "",
      imageUrl: decoded.picture || "",
    };
  } catch {
    return null;
  }
}

export async function auth() {
  const session = await getSession();
  return { userId: session?.userId ?? null };
}

export async function getOrCreateUserFromSession(session) {
  if (!session?.userId) return null;

  const db = getAdminDb();
  const userRef = db.collection("users").doc(session.userId);
  const snap = await userRef.get();

  if (snap.exists) {
    return serializeDoc(snap);
  }

  const now = new Date();
  const newUser = {
    firebaseUid: session.userId,
    email: session.email || "",
    name:
      session.name ||
      (session.email ? session.email.split("@")[0] : "EDITH User"),
    imageUrl: session.imageUrl || null,
    industry: null,
    bio: null,
    experience: null,
    skills: [],
    createdAt: now,
    updatedAt: now,
  };

  await userRef.set(newUser);
  return { id: session.userId, ...newUser };
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.userId) {
    throw new Error("Unauthorized");
  }

  const user = await getOrCreateUserFromSession(session);
  if (!user) {
    throw new Error("User not found");
  }

  return user;
}
