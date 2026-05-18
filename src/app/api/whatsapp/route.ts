import { NextResponse } from "next/server";
import { analyzeImageWithGemini } from "@/lib/vision";
import { firebase } from "@/lib/firebase";

export async function POST(req: Request) {
  try {
    // Twilio sends data as URL-encoded form data
    const bodyText = await req.text();
    const params = new URLSearchParams(bodyText);
    
    const incomingMessage = params.get("Body") || "";
    const fromNumber = params.get("From") || "";
    const mediaUrl = params.get("MediaUrl0"); // First attached image

    let replyMessage = "";

    if (mediaUrl) {
      // 1. Download the image from Twilio
      const imageResponse = await fetch(mediaUrl);
      const arrayBuffer = await imageResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64Image = buffer.toString("base64");

      // 2. Send image to Gemini AI
      try {
        const analysis = await analyzeImageWithGemini(base64Image);

        if (analysis.isFalseReport) {
          replyMessage = "❌ AI Detection: We detected that this is not a valid campus issue (e.g. human, animal, meme). False reports are against campus protocol.";
        } else {
          // 3. Create the issue in Firebase
          const issueId = crypto.randomUUID();
          
          await firebase.from("issues").insert([{
            id: issueId,
            title: analysis.title,
            description: `Reported via WhatsApp: ${analysis.description}\n\nOriginal Text: ${incomingMessage}`,
            category: analysis.category,
            severity: analysis.severity,
            status: "open",
            location_details: "WhatsApp Submission (Location pending verification)",
            image_url: mediaUrl, // Saving the Twilio URL directly
            upvotes: 1,
            downvotes: 0,
            reporter_id: "00000000-0000-0000-0000-000000000001", // Default to the Student Demo Account
            created_at: new Date().toISOString()
          }]);

          replyMessage = `✅ Report Received!\n\nAI Analysis: ${analysis.title}\nSeverity: ${analysis.severity.toUpperCase()}\n\nOur staff has been notified instantly via the dashboard.`;
        }
      } catch (aiError) {
        console.error("AI Error:", aiError);
        replyMessage = "⚠️ We received your photo, but our AI is currently offline. Please report via the app.";
      }
    } else {
      // No image attached
      replyMessage = "👋 Welcome to CampusVoice!\n\nTo report an issue, please send a PHOTO of the problem along with an optional description.";
    }

    // Return TwiML (Twilio XML response format)
    const xmlResponse = `
      <Response>
        <Message>${replyMessage}</Message>
      </Response>
    `;

    return new NextResponse(xmlResponse.trim(), {
      status: 200,
      headers: {
        "Content-Type": "text/xml",
      },
    });

  } catch (error) {
    console.error("WhatsApp Webhook Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
