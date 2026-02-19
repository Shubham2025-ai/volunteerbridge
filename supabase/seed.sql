-- VolunteerBridge Seed Data
-- Run AFTER schema.sql and AFTER creating a test user via the signup page.
-- Replace the UUIDs below with real ones from your Supabase auth.users table.

-- Step 1: Get your test user's UUID from Supabase Dashboard → Authentication → Users
-- Then replace 'YOUR_USER_UUID' below

-- Step 2: Create organizations
INSERT INTO organizations (admin_id, name, slug, description, mission, city, category, status, volunteer_count) VALUES
('YOUR_USER_UUID', 'Teach For India', 'teach-for-india', 
 'A fellowship program placing talented graduates in under-resourced schools across India.',
 'To build a movement of leaders who will eliminate educational inequity.',
 'Pune', 'education', 'verified', 2400),

('YOUR_USER_UUID', 'Goonj', 'goonj',
 'Urban-to-rural channelization of material and a catalyst for disaster relief and development.',
 'Mobilizing urban material surplus for rural development.',
 'Mumbai', 'disaster_relief', 'verified', 8500),

('YOUR_USER_UUID', 'Pratham', 'pratham',
 'Working with children and youth to see that every child is in school and learning well.',
 'Every child in school, and learning well.',
 'Mumbai', 'education', 'verified', 15000),

('YOUR_USER_UUID', 'Wildlife SOS', 'wildlife-sos',
 'Working to rescue and rehabilitate wildlife in distress across India.',
 'Protecting India''s wildlife and natural heritage.',
 'Agra', 'animals', 'verified', 320),

('YOUR_USER_UUID', 'iVolunteer', 'ivolunteer',
 'India''s leading volunteer management company connecting individuals with NGOs.',
 'Making volunteerism mainstream in India.',
 'Bangalore', 'other', 'verified', 45000);

-- Step 3: Create sample opportunities (replace org_ids with real ones from above insert)
-- You can get them by running: SELECT id, name FROM organizations;

-- After getting org IDs, insert opportunities like:
/*
INSERT INTO opportunities (org_id, title, description, category, city, compensation_type, commitment, positions_available) VALUES
('<TEACH_FOR_INDIA_ORG_ID>', 'Math Tutor for Government School Students',
 'Join our fellowship to teach mathematics to Class 6-8 students in government schools in Pune. You will work with a cohort of 30 students, designing lesson plans and tracking learning outcomes. No prior teaching experience required — we provide full training.

What you will do:
- Teach 2 hours of math daily, Monday to Friday
- Track student progress using our learning management system
- Participate in weekly teacher development sessions
- Mentor students on study habits and future aspirations

Who we are looking for:
- Passionate about education and social change
- Strong math fundamentals (10+2 or above)
- Fluent in Marathi or Hindi preferred
- Minimum 6-month commitment',
 'education', 'Pune', 'stipend', 'weekly', 5),

('<GOONJ_ORG_ID>', 'Weekend Collection Drive Volunteer',
 'Help us collect, sort, and process donations of clothes, utensils, and everyday items at our Pune processing center. One-time or recurring weekend volunteering available.',
 'disaster_relief', 'Pune', 'unpaid', 'one_time', 20),

('<WILDLIFE_SOS_ORG_ID>', 'Wildlife Data Entry & Research Assistant',
 'Remote role helping our research team digitize wildlife encounter data, maintain spreadsheets, and assist with report writing. Perfect for zoology or environmental science students.',
 'animals', 'Agra', 'unpaid', 'flexible', 3);
*/

-- Note: The seed data above is a template.
-- For a demo, you can either:
-- 1. Use the web interface to create organizations and listings
-- 2. Update the UUIDs above and run this SQL

SELECT 'Seed data template ready. Update UUIDs and uncomment opportunity inserts.' as status;
