import { config } from "dotenv";
config({ path: ".env.local" });
import { MOCK_USERS, MOCK_ISSUES, DEFAULT_SETTINGS } from "./src/lib/mock-data";
import { supabase } from "./src/lib/firebase";

async function seed() {
  console.log("Seeding Firebase with mock data...");
  
  try {
    // Seed Settings
    console.log("Seeding Settings...");
    await supabase.from("settings").upsert([{ id: "00000000-0000-0000-0000-000000000000", ...DEFAULT_SETTINGS }]);
    
    // Seed Users
    console.log(`Seeding ${MOCK_USERS.length} Users...`);
    await supabase.from("profiles").upsert(MOCK_USERS);
    
    // Seed Issues
    console.log(`Seeding ${MOCK_ISSUES.length} Issues...`);
    await supabase.from("issues").upsert(MOCK_ISSUES);
    
    console.log("Seeding complete! Firebase is now fully populated with the demo data.");
  } catch (error) {
    console.error("Error seeding Firebase:", error);
  }
}

seed();
