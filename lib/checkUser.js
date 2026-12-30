import { getSession, getOrCreateUserFromSession } from "./auth";

export const checkUser = async () => {
  const session = await getSession();
  if (!session) {
    return null;
  }

  try {
    return await getOrCreateUserFromSession(session);
  } catch (error) {
    console.error("checkUser error:", error.message);
    return null;
  }
};
