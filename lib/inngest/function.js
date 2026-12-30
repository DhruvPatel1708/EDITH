import { getAdminDb } from "@/lib/firebase/admin";
import { inngest } from "./client";
import { generateGeminiText } from "@/lib/gemini";

export const generateIndustryInsights = inngest.createFunction(
  { name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" }, // Run every Sunday at midnight
  async ({ step }) => {
    const industries = await step.run("Fetch industries", async () => {
      const db = getAdminDb();
      const snap = await db.collection("industryInsights").get();
      return snap.docs.map((doc) => ({
        id: doc.id,
        industry: doc.data().industry || doc.id,
      }));
    });

    for (const { id, industry } of industries) {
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

      const text = await step.ai.wrap(
        "gemini",
        (p) => generateGeminiText(p),
        prompt
      );

      const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
      const insights = JSON.parse(cleanedText);

      await step.run(`Update ${industry} insights`, async () => {
        const db = getAdminDb();
        const now = new Date();
        await db
          .collection("industryInsights")
          .doc(id)
          .update({
            ...insights,
            lastUpdated: now,
            nextUpdate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
          });
      });
    }
  }
);
