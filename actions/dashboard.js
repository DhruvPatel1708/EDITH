"use server";

import { getAdminDb } from "@/lib/firebase/admin";
import { requireUser } from "@/lib/auth";
import { serializeDoc } from "@/lib/firestore";
import { generateGeminiText } from "@/lib/gemini";

export const generateAIInsights = async (industry) => {
  const prompt = `
          Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
          {
            "salaryRanges": [
              { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
            ],
            "growthRate": number,
            "demandLevel": "High" | "Medium" | "Low",
            "topSkills": ["skill1", "skill2"],
            "marketOutlook": "Positive" | "Neutral" | "Negative",
            "keyTrends": ["trend1", "trend2"],
            "recommendedSkills": ["skill1", "skill2"]
          }
          
          IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
          Include at least 5 common roles for salary ranges.
          Growth rate should be a percentage.
          Include at least 5 skills and trends.
        `;

  const text = await generateGeminiText(prompt);
  const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

  return JSON.parse(cleanedText);
};

export async function getIndustryInsights() {
  const user = await requireUser();

  if (!user.industry) {
    throw new Error("User industry is not set");
  }

  const db = getAdminDb();
  const insightRef = db.collection("industryInsights").doc(user.industry);
  const insightSnap = await insightRef.get();

  if (!insightSnap.exists) {
    const insights = await generateAIInsights(user.industry);
    const now = new Date();
    const record = {
      industry: user.industry,
      ...insights,
      lastUpdated: now,
      nextUpdate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    };

    await insightRef.set(record);
    return { id: user.industry, ...record };
  }

  return serializeDoc(insightSnap);
}
