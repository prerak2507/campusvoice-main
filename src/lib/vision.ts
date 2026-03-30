export interface GeminiAnalysisResult {
  title: string;
  category: "infrastructure" | "cleanliness" | "discipline" | "safety" | "other" | "false_report";
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  isFalseReport: boolean;
}

/**
 * Analyzes an image using Google Gemini 1.5 Flash.
 * This replaces the older Google Cloud Vision implementation for better reliability
 * and human-like classification of campus issues.
 */
export async function analyzeImageWithGemini(base64Image: string): Promise<GeminiAnalysisResult> {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn("No Institutional Gemini API Key found. Returning mock analysis.");
    return {
      title: "Structural Integrity Assessment",
      category: "infrastructure",
      severity: "medium",
      description: "Auto-detected a building facade anomaly. (Mock Mode Active)",
      isFalseReport: false
    };
  }

  // Clean base64 content
  const base64Content = base64Image.split(",")[1] || base64Image;

  try {
    // Upgraded to Gemini 2.5 Flash (v1beta) for the March 2026 intelligence protocol
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: "Analyze this image for campus infrastructure or maintenance issues. Return a valid JSON object with: title (concise, professional), category (one of: 'infrastructure', 'cleanliness', 'discipline', 'safety', 'other'), severity (one of: 'low', 'medium', 'high', 'critical'), description (brief, technical details of what you see), isFalseReport (boolean, set to true if the image contains animals, humans, memes, or is irrelevant to campus maintenance). Only return the JSON." },
              { 
                inline_data: { 
                  mime_type: "image/jpeg", 
                  data: base64Content 
                } 
              }
            ]
          }],
          generationConfig: {
            responseMimeType: "application/json",
          }
        }),
      }
    );

    const data = await response.json();
    
    if (!response.ok) {
        if (response.status === 400 && data.error?.message?.includes("API key not valid")) {
            throw new Error("INVALID_API_KEY: The provided Gemini API key is unauthorized. Please check your .env.local.");
        }
        if (response.status === 403) {
            throw new Error("INVALID_API_KEY: The Gemini API key is forbidden (403). Check project restrictions.");
        }
        throw new Error(`Gemini Intelligence Error (${response.status}): ${data.error?.message || response.statusText}`);
    }

    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) throw new Error("Empty response from Intelligence Engine.");

    const result = JSON.parse(textResponse);
    
    if (result.isFalseReport) {
      return {
        title: "False Report Protocol Triggered",
        category: "discipline",
        severity: "low",
        description: "CRITICAL: This imagery has been flagged for containing non-eligible subjects (human, animal, or graphic media). Submission of false or irrelevant reports is a violation of campus protocol.",
        isFalseReport: true
      };
    }

    return {
      title: result.title || "Environmental Incident",
      category: result.category || "other",
      severity: result.severity || "medium",
      description: result.description || "Identified an institutional asset anomaly via multimodal analysis.",
      isFalseReport: false
    };

  } catch (error: any) {
    console.error("Gemini Intelligence Sync Failure:", error);
    
    if (error.message?.includes("INVALID_API_KEY")) {
        throw error;
    }
    
    throw new Error("AI analysis temporarily unavailable. Please enter issue details manually.");
  }
}

