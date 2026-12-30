"use server";

import { getAdminDb } from "@/lib/firebase/admin";
import { requireUser } from "@/lib/auth";
import { serializeDoc } from "@/lib/firestore";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "./dashboard";

export async function updateUser(data) {
  const user = await requireUser();
  const db = getAdminDb();

  try {
    const insightRef = db.collection("industryInsights").doc(data.industry);
    const insightSnap = await insightRef.get();

    if (!insightSnap.exists) {
      const insights = await generateAIInsights(data.industry);
      const now = new Date();
      await insightRef.set({
        industry: data.industry,
        ...insights,
        lastUpdated: now,
        nextUpdate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      });
    }

    const userRef = db.collection("users").doc(user.id);
    await userRef.update({
      industry: data.industry,
      experience: data.experience,
      bio: data.bio,
      skills: data.skills,
      updatedAt: new Date(),
    });

    const updatedSnap = await userRef.get();

    revalidatePath("/");
    return serializeDoc(updatedSnap);
  } catch (error) {
    console.error("Error updating user and industry:", error.message);
    throw new Error("Failed to update profile");
  }
}

export async function getUserOnboardingStatus() {
  try {
    const user = await requireUser();
    return {
      isOnboarded: Boolean(user?.industry),
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error("Failed to check onboarding status");
  }
}
