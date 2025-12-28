import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Helper to safely get AI instance
const getAI = () => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeLeaveReason = async (reason: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "AI Service Unavailable";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        You are a helpful HR assistant for a Cambodian institute. 
        Analyze the following leave reason (in Khmer) and provide a very short suggestion (1 sentence in Khmer) on whether it sounds reasonable or if more document proof (like medical cert) might be needed.
        
        Reason: "${reason}"
        
        Output in Khmer only.
      `,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "";
  }
};

export const chatWithBot = async (history: string[], message: string): Promise<string> => {
  const ai = getAI();
  if (!ai) return "សូមអភ័យទោស ប្រព័ន្ធ AI មិនដំណើរការ។";

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: "You are a polite and helpful assistant for a Cambodian Education Institute Leave Management System. Answer questions about leave policy, schedules, and general HR inquiries in Khmer."
      }
    });

    // Note: In a real app, we'd rebuild history properly. For now, we just send the new message contextually.
    const result = await chat.sendMessage({ message });
    return result.text || "";
  } catch (error) {
    return "មានបញ្ហាបច្ចេកទេស។";
  }
};

// New Function to Analyze Mission Documents (Images)
export const analyzeMissionDocument = async (base64Image: string): Promise<any> => {
  const ai = getAI();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity, or detect from input
            },
          },
          {
            text: `Analyze this Cambodian official mission letter (លិខិតឧទ្ទេសនាម). 
            Extract the following details in JSON format:
            {
              "title": "Subject/Purpose of mission in Khmer",
              "location": "Location/Province in Khmer",
              "startDate": "YYYY-MM-DD",
              "endDate": "YYYY-MM-DD",
              "participants": ["List of Khmer names found in the document"]
            }
            Ensure dates are formatted correctly. If multiple people are listed, extract all names.
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonText = response.text || "{}";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Mission Analysis Error:", error);
    return null;
  }
};