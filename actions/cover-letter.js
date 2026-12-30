"use server";

import { getAdminDb } from "@/lib/firebase/admin";
import { requireUser } from "@/lib/auth";
import { serializeDoc } from "@/lib/firestore";
import { generateGeminiText } from "@/lib/gemini";

export async function generateCoverLetter(data) {
  const user = await requireUser();
  const db = getAdminDb();

  const prompt = `
    Write a professional cover letter for a ${data.jobTitle} position at ${
    data.companyName
  }.
    
    About the candidate:
    - Industry: ${user.industry}
    - Years of Experience: ${user.experience}
    - Skills: ${user.skills?.join(", ")}
    - Professional Background: ${user.bio}
    
    Job Description:
    ${data.jobDescription}
    
    Requirements:
    1. Use a professional, enthusiastic tone
    2. Highlight relevant skills and experience
    3. Show understanding of the company's needs
    4. Keep it concise (max 400 words)
    5. Use proper business letter formatting in markdown
    6. Include specific examples of achievements
    7. Relate candidate's background to job requirements
    
    Format the letter in markdown.
  `;

  try {
    const content = await generateGeminiText(prompt);
    const now = new Date();
    const record = {
      content,
      jobDescription: data.jobDescription || "",
      companyName: data.companyName,
      jobTitle: data.jobTitle,
      status: "completed",
      userId: user.id,
      createdAt: now,
      updatedAt: now,
    };

    const docRef = await db.collection("coverLetters").add(record);
    return { id: docRef.id, ...record };
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
  const user = await requireUser();
  const db = getAdminDb();

  const snap = await db
    .collection("coverLetters")
    .where("userId", "==", user.id)
    .get();

  return snap.docs
    .map(serializeDoc)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getCoverLetter(id) {
  const user = await requireUser();
  const db = getAdminDb();

  const docSnap = await db.collection("coverLetters").doc(id).get();
  if (!docSnap.exists) return null;

  const coverLetter = serializeDoc(docSnap);
  if (coverLetter.userId !== user.id) return null;

  return coverLetter;
}

export async function deleteCoverLetter(id) {
  const user = await requireUser();
  const db = getAdminDb();

  const docRef = db.collection("coverLetters").doc(id);
  const docSnap = await docRef.get();

  if (!docSnap.exists || docSnap.data().userId !== user.id) {
    throw new Error("Cover letter not found");
  }

  const deleted = serializeDoc(docSnap);
  await docRef.delete();
  return deleted;
}
