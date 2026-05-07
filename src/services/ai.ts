import { GoogleGenAI } from "@google/genai";
import { FormData, AssessmentReport } from "../types";

let aiInstance: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
       console.error("GEMINI_API_KEY is missing. Assessment report will be generic.");
       return null;
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export async function generateAssessmentReport(data: FormData): Promise<AssessmentReport> {
  const ai = getAI();
  
  if (!ai) {
    // Fallback if no API key
    return {
      summary: `${data.businessName} is in the ${data.businessStage} stage and facing challenges with ${data.challenges.join(", ")}.`,
      keyChallenges: data.challenges,
      readinessScore: 65,
      insights: ["Your business has a solid foundation."],
      recommendations: ["Focus on systematizing your client delivery."],
      nextSteps: ["Book a discovery call to discuss a tailored growth plan."]
    };
  }

  const prompt = `
    You are a high-end business consultant for MSMEs (Micro, Small, and Medium Enterprises). 
    Your business, "Growth Minds Consulting", helps struggling MSMEs unlock growth potential by simplifying operations and systematizing delivery.
    
    Based on the following client intake data, generate a professional, high-value, and personalized assessment report.
    The tone should be warm, advisory, and expert.
    
    CLIENT DATA:
    - Name: ${data.firstName} ${data.lastName}
    - Business: ${data.businessName} (${data.businessStage})
    - Location: ${data.location}
    - Industry/Service: ${data.serviceType}
    - Target: ${data.targetSegment}
    - Years: ${data.yearsInBusiness}
    - Selected Challenges: ${data.challenges.join(", ")}
    - Biggest Pain Point: ${data.biggestChallenge}
    - Current Workaround: ${data.currentSolution}
    - 3-6 Month Goals: ${data.goals3to6Months}
    - Investment Capacity: ${data.budgetRange}
    - Timeline: ${data.timeline}
    
    RESPONSE FORMAT (JSON only):
    {
      "summary": "A 2-3 sentence overview of their current situation.",
      "keyChallenges": ["List 3 specific refined challenges based on their input"],
      "readinessScore": 0-100 (integer representing how ready they are for scaling),
      "insights": ["3 deep insights into why they might be stuck"],
      "recommendations": ["3-4 actionable high-level recommendations"],
      "nextSteps": ["3 clear next steps for working with Growth Minds Consulting"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const report = JSON.parse(response.text || "{}");
    return {
      summary: report.summary || "Unable to generate summary.",
      keyChallenges: report.keyChallenges || data.challenges,
      readinessScore: report.readinessScore || 50,
      insights: report.insights || [],
      recommendations: report.recommendations || [],
      nextSteps: report.nextSteps || ["Contact us for more details."]
    };
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
}
