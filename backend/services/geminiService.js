const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const analyzeTicket = async (subject, description) => {
  try {
    const prompt = `
You are an AI customer support assistant.

Analyze the following customer support ticket.

Subject:
${subject}

Description:
${description}

Return ONLY valid JSON in exactly this format:

{
  "category": "Technical",
  "urgency": "High",
  "aiSuggestedResponse": "Your suggested response here"
}

Category must be exactly one of:
Technical, Billing, Account, Product, Other

Urgency must be exactly one of:
Low, Medium, High, Critical

Do not include markdown.
Do not include code fences.
Return only JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    const text = response.text.trim();

    // Remove accidental markdown code fences
    const cleanText = text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const result = JSON.parse(cleanText);

    return result;

  } catch (error) {
    console.error("❌ Gemini AI Error:", error.message);

    return {
      category: "Other",
      urgency: "Low",
      aiSuggestedResponse:
        "Thank you for contacting support. Our team will review your issue and get back to you shortly."
    };
  }
};

module.exports = {
  analyzeTicket
};