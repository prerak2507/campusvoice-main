// 1. ENVIRONMENT SETUP
const FIREBASE_API_KEY = "AIzaSyDgK-VMSzWosEhoyYkeK9zOskxlP3A1_jA";
const GEMINI_API_KEY = "AIzaSyDh67JxcpFyJwpJRy2x8MjjQscAWGQJC5s";

process.env.NEXT_PUBLIC_FIREBASE_API_KEY = FIREBASE_API_KEY;
process.env.NEXT_PUBLIC_GEMINI_API_KEY = GEMINI_API_KEY;
process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = "campusvoice-177b2.firebaseapp.com";
process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = "campusvoice-177b2";
process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET = "campusvoice-177b2.firebasestorage.app";
process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = "77874181233";
process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:77874181233:web:dbbcd086d8125ee35b17d0";

// CAMPUS MASTER LIST (For AI Validation)
const CAMPUS_BUILDINGS = [
    "A-Wing", "B-Wing", "C-Wing", "D-Wing",
    "Block 1 (IT & Engineering)", "Block 2 (Management)", "Block 3 (Science)",
    "Main Library", "Central Canteen", "Auditorium",
    "Boys Hostel (Block A/B)", "Girls Hostel (Block C)",
    "Sports Complex", "Admin Office", "Parking Area"
];

// ACCESS CONTROL LIST (Special ID / Mobile Whitelist)
// Set to [] to allow all during testing, or populate with mobile numbers (e.g. "919876543210@c.us")
const WHITELIST: string[] = []; 
const WHITELIST_ONLY = false; 

const SEVERITY_TIME_MAP: Record<string, string> = {
    "low": "5-7 working days",
    "medium": "3-5 working days",
    "high": "1-2 working days",
    "critical": "24 hours"
};

console.log("🚀 STARTING CAMPUSVOICE INTELLIGENT AGENT...");

async function startBot() {
    const pkg = await import('whatsapp-web.js');
    const { Client, LocalAuth } = (pkg as any).default || pkg;
    const qrcode = await import('qrcode-terminal');
    const { analyzeImageWithGemini } = await import('./src/lib/vision');
    const { supabase } = await import('./src/lib/firebase');
    const crypto = await import('crypto');
    const md5Import = await import('md5');
    const md5 = (md5Import as any).default || md5Import;

    type ConversationStep = 'WAITING_FOR_CONFIRMATION' | 'WAITING_FOR_BUILDING' | 'WAITING_FOR_AREA' | 'WAITING_FOR_MORE_OR_END';
    interface UserState {
        step: ConversationStep;
        analysis: any;
        hash: string;
        mediaData: string;
        mimeType: string;
        building?: string;
        area?: string;
        extraInfo: string[];
        blurCount: number;
        timestamp: number;
    }
    const userStates = new Map<string, UserState>();

    const client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: {
            headless: false,
            protocolTimeout: 0,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        },
        webVersionCache: {
            type: 'remote',
            remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2413.51.html',
        }
    });

    client.on('qr', (qr: string) => console.log('🌐 QR CODE READY IN BROWSER'));
    client.on('ready', () => console.log('\n🎯 AGENT IS ONLINE AND READY!'));

    async function validateWithAI(userInput: string, context: string): Promise<boolean> {
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: `
                            Campus Buildings: ${CAMPUS_BUILDINGS.join(', ')}
                            Question Context: ${context}
                            User Answer: "${userInput}"
                            
                            Task: Is this answer valid for a campus report? 
                            - If it's a building from the list or a room/floor/wing, answer YES.
                            - If it's emojis, random chat, or irrelevant talk, answer NO.
                            Only answer YES or NO.
                        ` }] }]
                    })
                }
            );
            if (!response.ok) return true; // Fallback to allowing input if API fails
            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.toUpperCase();
            return text?.includes('YES') || false;
        } catch (e) { return true; } 
    }
    async function finalizeReport(userId: string, msg: any) {
        const state = userStates.get(userId)!;
        try {
            const estTime = SEVERITY_TIME_MAP[state.analysis.severity] || "3-5 working days";
            
            const finalDesc = state.extraInfo.length > 0 
                ? `${state.analysis.description}\n\nAdditional Notes:\n- ${state.extraInfo.join('\n- ')}` 
                : state.analysis.description;
            
            const dataUri = `data:${state.mimeType};base64,${state.mediaData}`;
            const fullLocation = `${state.area || 'Unknown Area'}, ${state.building || 'Unknown Building'}`;
            
            await supabase.from("issues").insert([{
                id: crypto.randomUUID(),
                title: state.analysis.title,
                description: finalDesc,
                domain: state.analysis.category === 'cleanliness' ? 'cleanliness' : 'infrastructure',
                category: state.analysis.category,
                severity: state.analysis.severity,
                status: "submitted", // Directly show in community report
                building: state.building, area: state.area,
                imageUrl: dataUri, fingerprint: state.hash,
                upvotes: 1, downvotes: 0, supports: 1,
                reporterId: "00000000-0000-0000-0000-000000000001",
                reporterName: "WhatsApp Reporter",
                estimated_resolution: estTime,
                createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
            }]);
            
            msg.reply(`✅ *Report Submitted!*\n\nLocation: *${fullLocation}*\nIssue: *${state.analysis.title}*\nPriority: *${state.analysis.severity.toUpperCase()}*\n\n⏱️ *Est. Resolution:* ${estTime}.\n*Status:* Task is logged and in queue. *Session Closed.*`);
            userStates.delete(userId);
        } catch (err) { 
            console.error("Save error:", err);
            msg.reply("⚠️ Save error."); 
        }
    }

    client.on('message', async (msg: any) => {
        const userId = msg.from;
        const text = msg.body?.trim() || "";

        // ACCESS CONTROL CHECK
        if (WHITELIST_ONLY && WHITELIST.length > 0 && !WHITELIST.includes(userId)) {
            if (text.toLowerCase().includes('#report')) {
                msg.reply("🔒 *Access Restricted:* This WhatsApp instance is bound to specific institutional IDs. Your number is not recognized.");
            }
            return;
        }

        if (userStates.has(userId)) {
            const state = userStates.get(userId)!;
            
            if (state.step === 'WAITING_FOR_CONFIRMATION') {
                if (text.toUpperCase() === 'YES') {
                    state.step = 'WAITING_FOR_BUILDING';
                    msg.reply("📍 Step 1: Which *Building or Block* is this in? (e.g. A-Wing, Block 1, Library)");
                } else {
                    const isValid = await validateWithAI(text, "Confirmation/Description");
                    if (!isValid) return;
                    state.analysis.description = text;
                    state.step = 'WAITING_FOR_BUILDING';
                    msg.reply("📍 Description updated. Now, which *Building or Block* is this in?");
                }
                return;
            }
            if (state.step === 'WAITING_FOR_BUILDING') {
                const isValid = await validateWithAI(text, "Selecting building");
                if (!isValid) {
                    msg.reply("⚠️ I don't recognize that building. Please specify a valid Block or Wing (e.g. A-Wing, Block 2).");
                    return;
                }
                state.building = text;
                state.step = 'WAITING_FOR_AREA';
                msg.reply(`🏢 Building recorded: *${text}*.\n\nStep 2: Where *specifically* inside ${text}? (e.g. Room 302, 2nd Floor Washroom, Main Corridor)`);
                return;
            }
            if (state.step === 'WAITING_FOR_AREA') {
                const isValid = await validateWithAI(text, "Specific area in building");
                if (!isValid) {
                    msg.reply("⚠️ Please provide a specific room or area (e.g. Room 101).");
                    return;
                }
                state.area = text;
                state.step = 'WAITING_FOR_MORE_OR_END';
                msg.reply(`📝 Noted. Would you like to add any *further details* or *photos*, or should I *FINAL*ize the report?`);
                return;
            }
            if (state.step === 'WAITING_FOR_MORE_OR_END') {
                if (text.toUpperCase() === 'FINAL') return await finalizeReport(userId, msg);
                state.extraInfo.push(text);
                msg.reply("Recorded. Ready to *FINAL*ize?");
                return;
            }
        }

        if (!text.toLowerCase().includes('#report')) return;

        if (msg.hasMedia) {
            await msg.reply("👋 *CampusVoice Agent:* Initializing Analysis...");
            try {
                const media = await msg.downloadMedia();
                const imageHash = md5(media.data);

                // DUPLICATE IMAGE CHECK
                const { data: existing } = await supabase.from("issues").select("id").eq("fingerprint", imageHash).limit(1);
                if (existing && existing.length > 0) {
                    msg.reply("⚠️ *Duplicate Detected:* This image has already been reported. Institutional protocol prevents redundant records of the same incident.");
                    return;
                }
                
                // Consistency check if already in a session
                let context = "";
                if (userStates.has(userId)) {
                    context = userStates.get(userId)!.analysis.description;
                }

                const analysis = await analyzeImageWithGemini(media.data, context);
                
                if (analysis.isFalseReport) {
                    msg.reply("❌ *Rejected:* This image does not appear to be campus infrastructure. False report protocol triggered. *Chat ended.*");
                    userStates.delete(userId);
                    return;
                }

                if (analysis.isBlurry) {
                    const state = userStates.get(userId) || { blurCount: 0 } as any;
                    if (state.blurCount >= 1) {
                        msg.reply("❌ *Session Terminated:* Multiple blurry images received. Please try again later with better lighting. *Chat ended.*");
                        userStates.delete(userId);
                    } else {
                        state.blurCount = (state.blurCount || 0) + 1;
                        userStates.set(userId, state);
                        msg.reply("⚠️ *Image Blur Detected:* The photo is not clear enough for institutional records. Please send a *clear, steady photo* of the issue.");
                    }
                    return;
                }

                if (analysis.isMinorIssue) {
                    msg.reply("ℹ️ *Notice:* This issue (e.g. minor dust/small scuff) is categorized as daily maintenance and does not require a formal report. Please only report significant faults. *Chat ended.*");
                    userStates.delete(userId);
                    return;
                }

                if (analysis.isDifferentIssue && context) {
                    msg.reply("⚠️ *Inconsistency Detected:* This image appears to show a *different issue* than your previous upload. Please send a photo of the *same* issue if you wish to add more evidence.");
                    return;
                }

                // If we are adding a second image to an existing report
                if (userStates.has(userId)) {
                    const state = userStates.get(userId)!;
                    state.extraInfo.push(`[Additional Evidence: ${analysis.title}]`);
                    msg.reply("📸 *Evidence Added:* I've attached this new photo to your current report. Ready to *FINAL*ize?");
                    return;
                }

                userStates.set(userId, {
                    step: 'WAITING_FOR_CONFIRMATION',
                    analysis, hash: imageHash, mediaData: media.data, mimeType: media.mimetype,
                    extraInfo: [], blurCount: 0, timestamp: Date.now()
                });
                msg.reply(`🤖 *Analysis:* ${analysis.title}\n\n*Description:* ${analysis.description}\n\nIs this accurate? (Reply *YES* to confirm or type your own description)`);
            } catch (e) { 
                console.error("ANALYSIS_FAILURE:", e);
                msg.reply("⚠️ System busy."); 
            }
        }
    });

    client.initialize();
}

startBot();
