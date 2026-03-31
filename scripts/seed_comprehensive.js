import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase Environment Variables!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const USER_IDS = {
  arjun: '00000000-0000-0000-0000-000000000001',
  priya: '00000000-0000-0000-0000-000000000002',
  faculty: '00000000-0000-0000-0000-000000000003',
  staff: '00000000-0000-0000-0000-000000000004',
  warden: '00000000-0000-0000-0000-000000000005',
};

async function seed() {
  console.log('Starting high-quality seed (Reduced Volume)...');

  // 1. Seed Diverse Personas for Leaderboard
  const personas = [
    { id: USER_IDS.arjun, name: 'Arjun Mehta', email: 'student@demo.campusvoice.app', role: 'student', trust_points: 92, account_status: 'active' },
    { id: USER_IDS.priya, name: 'Priya Sharma', email: 'hosteller@demo.campusvoice.app', role: 'hosteller', trust_points: 78, account_status: 'active' },
    { id: USER_IDS.faculty, name: 'Dr. Ramesh Iyer', email: 'faculty@demo.campusvoice.app', role: 'faculty', trust_points: 95, account_status: 'active' },
    { id: USER_IDS.staff, name: 'Sunil Kumar', email: 'staff@demo.campusvoice.app', role: 'staff', trust_points: 50, account_status: 'active' },
    { id: USER_IDS.warden, name: 'Mrs. Kavita Nair', email: 'warden@demo.campusvoice.app', role: 'warden', trust_points: 65, account_status: 'active' },
    { id: crypto.randomUUID(), name: 'Ishaan Verma', email: 'ishaan@demo.campusvoice.app', role: 'student', trust_points: 88, account_status: 'active' },
    { id: crypto.randomUUID(), name: 'Ananya Das', email: 'ananya@demo.campusvoice.app', role: 'student', trust_points: 42, account_status: 'active' }
  ];

  for (const user of personas) {
    await supabase.from('profiles').upsert([user], { onConflict: 'id' });
  }
  console.log('✓ Leaderboard Personas Seeded');

  // 2. Clear previous data
  await supabase.from('issues').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  
  // 3. High-Quality Real-world Issues
  const qualityIssues = [
    {
      title: 'Broken Library AC (Central Wing)',
      description: 'The central air conditioning in the reading hall has been making loud noises and is effectively not cooling. Students finding it difficult to focus.',
      domain: 'campus', category: 'Electrical', building: 'Library', floor: '1', area: 'Reading Hall',
      severity: 'high', status: 'community_review', reporter_id: USER_IDS.arjun, reporter_name: 'Arjun Mehta',
      image_url: 'https://images.unsplash.com/photo-1542332213-9b5a5a3fab35?auto=format&fit=crop&q=80&w=800',
      upvotes: 12, created_at: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      title: 'Water Leakage in Hostel B Washroom',
      description: 'Major water seepage from the ceiling of the 2nd floor common washroom. Risk of short circuit with nearby light fixtures.',
      domain: 'hostel', category: 'Plumbing', building: 'Hostel B', floor: '2', area: 'Common Washroom',
      severity: 'critical', status: 'submitted', reporter_id: USER_IDS.priya, reporter_name: 'Priya Sharma',
      image_url: 'https://images.unsplash.com/photo-1585909693684-069fd6945613?auto=format&fit=crop&q=80&w=800',
      upvotes: 24, created_at: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      title: 'Flickering Street Lights (South Path)',
      description: 'Street lights between the Admin block and Canteen are flickering or dead. Visibility is poor after 7 PM.',
      domain: 'campus', category: 'Electrical', building: 'Main Campus', floor: '0', area: 'South Pathway',
      severity: 'medium', status: 'assigned', reporter_id: USER_IDS.arjun, reporter_name: 'Arjun Mehta',
      assigned_staff_id: USER_IDS.staff, assigned_staff_name: 'Sunil Kumar',
      image_url: 'https://images.unsplash.com/photo-1518005020250-6eb5f38075cc?auto=format&fit=crop&q=80&w=800',
      upvotes: 8, created_at: new Date(Date.now() - 3600000 * 12).toISOString()
    },
    {
      title: 'Damaged Desk in Lecture Hall 4',
      description: 'The front row desk in Hall 4 is completely detached from its base. Potential injury risk to students.',
      domain: 'campus', category: 'Furniture', building: 'Science Block', floor: '0', area: 'Lecture Hall 4',
      severity: 'low', status: 'resolved', reporter_id: USER_IDS.arjun, reporter_name: 'Arjun Mehta',
      image_url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800',
      upvotes: 3, created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ];

  const { error: iError } = await supabase.from('issues').insert(qualityIssues);
  if (iError) console.error('Quality Issues Error:', iError.message);
  else console.log('✓ 4 High-Quality Issues Seeded');

  console.log('Seeding complete! Dashboards will now look authentic.');
}

seed();
