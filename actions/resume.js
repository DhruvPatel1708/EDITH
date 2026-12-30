"use server";

import { getAdminDb } from "@/lib/firebase/admin";
import { requireUser } from "@/lib/auth";
import { serializeDoc } from "@/lib/firestore";
import { generateGeminiText } from "@/lib/gemini";
import { revalidatePath } from "next/cache";

export async function saveResume(content) {
  const user = await requireUser();
  const db = getAdminDb();

  try {
    const resumeRef = db.collection("resumes").doc(user.id);
    const existing = await resumeRef.get();
    const now = new Date();

    if (existing.exists) {
      await resumeRef.update({
        content,
        updatedAt: now,
      });
    } else {
      await resumeRef.set({
        userId: user.id,
        content,
        atsScore: null,
        feedback: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    const updatedSnap = await resumeRef.get();
    revalidatePath("/resume");
    return serializeDoc(updatedSnap);
  } catch (error) {
    console.error("Error saving resume:", error);
    throw new Error("Failed to save resume");
  }
}

export async function getResume() {
  const user = await requireUser();
  const db = getAdminDb();
  const resumeSnap = await db.collection("resumes").doc(user.id).get();

  return resumeSnap.exists ? serializeDoc(resumeSnap) : null;
}

export async function improveWithAI({ current, type }) {
  const user = await requireUser();

  const prompt = `
    As an expert resume writer, improve the following ${type} description for a ${user.industry} professional.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"

    Requirements:
    1. Use action verbs
    2. Include metrics and results where possible
    3. Highlight relevant technical skills
    4. Keep it concise but detailed
    5. Focus on achievements over responsibilities
    6. Use industry-specific keywords
    
    Format the response as a single paragraph without any additional text or explanations.
  `;

  try {
    const improvedContent = await generateGeminiText(prompt);
    return improvedContent;
  } catch (error) {
    console.error("Error improving content:", error);
    throw new Error("Failed to improve content");
  }
}
