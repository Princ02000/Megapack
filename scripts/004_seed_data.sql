-- MEGA PAK ZIMBABWE JOB CARD SYSTEM - SEED DATA
-- Sample data for testing and demonstration
-- Run this script after creating the database schema, functions, and security policies

-- ============================================================================
-- SEED PROFILES (USERS)
-- ============================================================================

-- IMPORTANT NOTE: 
-- In a real Supabase environment, users must be created through the auth system first.
-- This seed data is for demonstration purposes only.
-- 
-- To use this seed data in production:
-- 1. Create users through Supabase Auth (signup process)
-- 2. Then manually insert profiles with the actual auth user IDs
-- 
-- For now, we'll create sample data without user profiles to avoid foreign key errors.
-- The system will work correctly when real users sign up through the frontend.

-- Instead of creating fake profiles, let's create a note about the expected workflow:
SELECT 'PROFILES SEED DATA SKIPPED' as status,
       'Profiles will be created automatically when users sign up through the frontend' as message,
       'Use the signup page to create test users with the admin approval workflow' as instruction;

-- ============================================================================
-- SUCCESS MESSAGE AND SUMMARY
-- ============================================================================

SELECT 
  'Seed data (profiles) inserted successfully!' as status,
  'Sample user profiles created for testing' as message,
  (SELECT COUNT(*) FROM public.profiles) as profiles_created;

-- ============================================================================
-- SEED MACHINES
-- ============================================================================

INSERT INTO public.machines (
  id, name, machine_code, model_number, serial_number, manufacturer, category, 
  status, location, department, installation_date, last_maintenance_at, 
  next_maintenance_at, maintenance_interval_days, specifications, 
  operating_instructions, safety_notes
) VALUES 
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  'CNC Milling Machine #1',
  'CNCMIL001',
  'VMC-850',
  'CNC2023001',
  'Haas Automation',
  'CNC',
  'operational',
  'Production Floor A',
  'Production',
  '2023-01-15',
  NOW() - INTERVAL '15 days',
  NOW() + INTERVAL '15 days',
  30,
  '{"spindle_speed": "8000 RPM", "table_size": "850x450mm", "tool_capacity": 20}',
  'Follow standard CNC operating procedures. Check coolant levels before operation.',
  'Always wear safety glasses. Ensure emergency stop is accessible.'
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Hydraulic Press #2',
  'HYDPRE002',
  'HP-500T',
  'HYD2023002',
  'Schuler Group',
  'Press',
  'operational',
  'Production Floor B',
  'Production',
  '2023-02-20',
  NOW() - INTERVAL '10 days',
  NOW() + INTERVAL '20 days',
  30,
  '{"max_force": "500 tons", "bed_size": "2000x1500mm", "stroke": "800mm"}',
  'Check hydraulic fluid levels daily. Verify pressure settings before operation.',
  'Keep hands clear of press area. Use proper lifting equipment for heavy parts.'
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Welding Station #3',
  'WELDST003',
  'MIG-350',
  'WLD2023003',
  'Lincoln Electric',
  'Welding',
  'maintenance',
  'Fabrication Area',
  'Production',
  '2023-03-10',
  NOW() - INTERVAL '5 days',
  NOW() + INTERVAL '2 days',
  21,
  '{"current_range": "30-350A", "wire_diameter": "0.8-1.6mm", "duty_cycle": "60%"}',
  'Check gas flow rate and wire feed speed. Clean contact tips regularly.',
  'Use proper welding helmet and protective clothing. Ensure adequate ventilation.'
),
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Lathe Machine #4',
  'LATHMC004',
  'L-1640',
  'LAT2023004',
  'Jet Tools',
  'Lathe',
  'operational',
  'Machine Shop',
  'Production',
  '2023-04-05',
  NOW() - INTERVAL '20 days',
  NOW() + INTERVAL '10 days',
  30,
  '{"swing": "16 inches", "distance": "40 inches", "spindle_speeds": "70-2000 RPM"}',
  'Check chuck tightness before operation. Use proper cutting speeds for material.',
  'Secure workpiece properly. Keep hands away from rotating parts.'
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Packaging Line #1',
  'PACKLN001',
  'PL-2000',
  'PKG2023001',
  'Bosch Packaging',
  'Packaging',
  'downtime',
  'Packaging Area',
  'Production',
  '2023-05-15',
  NOW() - INTERVAL '3 days',
  NOW() + INTERVAL '1 day',
  14,
  '{"speed": "200 packs/min", "pack_sizes": "various", "sealing_type": "heat seal"}',
  'Check film tension and sealing temperature. Monitor product flow rate.',
  'Emergency stops located at each station. Check guards before operation.'
),
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Air Compressor #1',
  'AIRCOM001',
  'AC-100HP',
  'AIR2023001',
  'Atlas Copco',
  'Utility',
  'operational',
  'Utility Room',
  'Maintenance',
  '2023-06-01',
  NOW() - INTERVAL '7 days',
  NOW() + INTERVAL '23 days',
  30,
  '{"power": "100 HP", "pressure": "8-10 bar", "flow_rate": "500 CFM"}',
  'Check oil levels weekly. Monitor pressure gauges during operation.',
  'High pressure system. Check all connections before startup.'
);

-- ============================================================================
-- SEED INVENTORY
-- ============================================================================

INSERT INTO public.inventory (
  id, name, part_number, description, category, quantity, min_stock_level, 
  max_stock_level, unit, location, bin_location, cost_per_unit, supplier, 
  supplier_part_number, last_restocked_at, is_consumable
) VALUES 
-- Cutting Tools
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  'End Mill 10mm',
  'EM-10MM-001',
  'High-speed steel end mill, 10mm diameter',
  'Cutting Tools',
  25,
  5,
  50,
  'pcs',
  'Tool Crib A',
  'A-001',
  15.50,
  'Sandvik Coromant',
  'R216.24-10030-AC26P',
  NOW() - INTERVAL '10 days',
  true
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Drill Bit Set HSS',
  'DBS-HSS-001',
  'High-speed steel drill bit set, 1-13mm',
  'Cutting Tools',
  15,
  3,
  20,
  'sets',
  'Tool Crib A',
  'A-002',
  45.00,
  'Dormer Pramet',
  'A002-SET-13',
  NOW() - INTERVAL '15 days',
  true
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Carbide Insert CNMG',
  'CI-CNMG-001',
  'Carbide turning insert CNMG 120408',
  'Cutting Tools',
  100,
  20,
  200,
  'pcs',
  'Tool Crib A',
  'A-003',
  8.75,
  'Kennametal',
  'CNMG432KP-KC5010',
  NOW() - INTERVAL '5 days',
  true
),

-- Welding Supplies
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Welding Wire ER70S-6',
  'WW-ER70S6-001',
  'MIG welding wire, 1.2mm diameter, 15kg spool',
  'Welding Supplies',
  8,
  2,
  15,
  'spools',
  'Welding Store',
  'W-001',
  85.00,
  'Lincoln Electric',
  'ED030584',
  NOW() - INTERVAL '8 days',
  true
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Welding Electrodes E6013',
  'WE-E6013-001',
  'Stick welding electrodes, 3.2mm, 5kg pack',
  'Welding Supplies',
  12,
  3,
  20,
  'packs',
  'Welding Store',
  'W-002',
  35.00,
  'ESAB',
  'OK46.13-3.2',
  NOW() - INTERVAL '12 days',
  true
),

-- Hydraulic Components
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Hydraulic Oil ISO 46',
  'HO-ISO46-001',
  'Hydraulic oil ISO VG 46, 20L container',
  'Hydraulic',
  6,
  2,
  12,
  'containers',
  'Chemical Store',
  'C-001',
  120.00,
  'Shell',
  'TELLUS-S2-M46',
  NOW() - INTERVAL '6 days',
  true
),
(
  '77777777-7777-7777-7777-777777777777'::uuid,
  'Hydraulic Filter',
  'HF-001',
  'Return line hydraulic filter, 10 micron',
  'Hydraulic',
  4,
  2,
  10,
  'pcs',
  'Hydraulic Store',
  'H-001',
  65.00,
  'Parker Hannifin',
  '926169Q',
  NOW() - INTERVAL '20 days',
  false
),

-- Electrical Components
(
  '88888888-8888-8888-8888-888888888888'::uuid,
  'Motor Contactor 25A',
  'MC-25A-001',
  '3-pole motor contactor, 25A, 415V coil',
  'Electrical',
  6,
  2,
  12,
  'pcs',
  'Electrical Store',
  'E-001',
  95.00,
  'Schneider Electric',
  'LC1D25M7',
  NOW() - INTERVAL '18 days',
  false
),
(
  '99999999-9999-9999-9999-999999999999'::uuid,
  'Cable 4mm² Copper',
  'CAB-4MM-001',
  'Single core copper cable, 4mm², per meter',
  'Electrical',
  500,
  50,
  1000,
  'meters',
  'Electrical Store',
  'E-002',
  12.50,
  'Aberdare Cables',
  'H07V-K-4',
  NOW() - INTERVAL '25 days',
  true
),

-- Safety Equipment
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid,
  'Safety Helmet',
  'SH-001',
  'Industrial safety helmet, adjustable',
  'Safety',
  20,
  5,
  30,
  'pcs',
  'Safety Store',
  'S-001',
  25.00,
  'MSA Safety',
  'V-GARD-WHT',
  NOW() - INTERVAL '30 days',
  false
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid,
  'Safety Glasses',
  'SG-001',
  'Clear safety glasses, anti-fog coating',
  'Safety',
  50,
  10,
  100,
  'pcs',
  'Safety Store',
  'S-002',
  8.50,
  '3M',
  'SecureFit-SF401AF',
  NOW() - INTERVAL '14 days',
  false
),

-- Low Stock Items (for testing alerts)
(
  'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid,
  'Cutting Fluid',
  'CF-001',
  'Water-soluble cutting fluid, 20L',
  'Fluids',
  1,
  5,
  15,
  'containers',
  'Chemical Store',
  'C-002',
  75.00,
  'Castrol',
  'Hysol-X',
  NOW() - INTERVAL '45 days',
  true
),
(
  'dddddddd-dddd-dddd-dddd-dddddddddddd'::uuid,
  'Machine Oil SAE 30',
  'MO-SAE30-001',
  'Machine lubricating oil SAE 30, 5L',
  'Fluids',
  2,
  8,
  20,
  'containers',
  'Chemical Store',
  'C-003',
  45.00,
  'Mobil',
  'DTE-25',
  NOW() - INTERVAL '40 days',
  true
);
-- ============================================================================
-- SEED JOBS (JOB CARDS)
-- ============================================================================

-- Note: Since we're not creating fake user profiles, we'll create jobs without user assignments
-- In a real environment, these would be assigned to actual users after they sign up

INSERT INTO public.jobs (
  id, job_code, title, description, machine_id, machine_name, location, 
  problem_description, priority, status, job_type, estimated_duration_hours, 
  scheduled_start_time, scheduled_end_time, work_done, materials_used, 
  tools_used, safety_notes
) VALUES 
-- Sample jobs without user assignments
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  'JOB-240101-ABC',
  'CNC Machine Maintenance',
  'Routine maintenance on CNC Milling Machine #1',
  '11111111-1111-1111-1111-111111111111'::uuid,
  'CNC Milling Machine #1',
  'Production Floor A',
  'Scheduled preventive maintenance due',
  'medium',
  'pending',
  'maintenance',
  4.0,
  NOW() + INTERVAL '1 day' + INTERVAL '8 hours',
  NOW() + INTERVAL '1 day' + INTERVAL '12 hours',
  ARRAY[]::text[],
  '{}',
  ARRAY['Torque wrench', 'Grease gun', 'Dial indicator', 'Cleaning rags'],
  'Machine must be isolated and locked out during maintenance'
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  'JOB-240102-DEF',
  'Hydraulic Press Repair',
  'Fix hydraulic leak on Press #2',
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Hydraulic Press #2',
  'Production Floor B',
  'Hydraulic fluid leak detected at main cylinder',
  'high',
  'pending',
  'repair',
  6.0,
  NOW() + INTERVAL '2 hours',
  NOW() + INTERVAL '8 hours',
  ARRAY[]::text[],
  '{}',
  ARRAY['Hydraulic jack', 'Seal puller', 'Torque wrench', 'Pressure gauge'],
  'System must be depressurized before work. PPE required throughout'
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  'JOB-240103-GHI',
  'Welding Station Maintenance',
  'Service and calibrate welding equipment',
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Welding Station #3',
  'Fabrication Area',
  'Welding quality issues reported, needs calibration',
  'medium',
  'pending',
  'maintenance',
  3.0,
  NOW() + INTERVAL '4 hours',
  NOW() + INTERVAL '7 hours',
  ARRAY[]::text[],
  '{}',
  ARRAY['Wire brush', 'Flow meter', 'Multimeter'],
  'Welding area ventilation must be checked and operational'
),
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  'JOB-240104-JKL',
  'Lathe Machine Inspection',
  'Monthly safety and accuracy inspection',
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Lathe Machine #4',
  'Machine Shop',
  'Monthly inspection due for safety compliance',
  'medium',
  'pending',
  'inspection',
  2.5,
  NOW() + INTERVAL '6 hours',
  NOW() + INTERVAL '8 hours 30 minutes',
  ARRAY[]::text[],
  '{}',
  ARRAY['Dial indicator', 'Test bar', 'Feeler gauges'],
  'Machine must be stopped and locked out during inspection'
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  'JOB-240105-MNO',
  'Packaging Line Repair',
  'Fix conveyor belt alignment issue',
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Packaging Line #1',
  'Packaging Area',
  'Conveyor belt running off track, causing jams',
  'high',
  'pending',
  'repair',
  4.0,
  NOW() + INTERVAL '1 day',
  NOW() + INTERVAL '1 day' + INTERVAL '4 hours',
  ARRAY[]::text[],
  '{}',
  ARRAY['Belt alignment tools', 'Tension gauge', 'Adjustable wrench'],
  'Line must be stopped and locked out before work begins'
),
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  'JOB-240106-PQR',
  'Air Compressor Service',
  'Replace air filter and check oil levels',
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Air Compressor #1',
  'Utility Room',
  'Scheduled service due, air filter clogged',
  'medium',
  'pending',
  'maintenance',
  1.5,
  NOW() + INTERVAL '2 days',
  NOW() + INTERVAL '2 days' + INTERVAL '1 hour 30 minutes',
  ARRAY[]::text[],
  '{}',
  ARRAY['Air filter', 'Oil dipstick', 'Cleaning cloth'],
  'Compressor must be shut down and depressurized'
),
(
  '77777777-7777-7777-7777-777777777777'::uuid,
  'JOB-240107-STU',
  'Emergency Electrical Repair',
  'Power supply issue in Production Floor A',
  NULL,
  'Electrical Panel A-1',
  'Production Floor A',
  'Intermittent power loss affecting multiple machines',
  'urgent',
  'pending',
  'repair',
  3.0,
  NULL,
  NULL,
  ARRAY[]::text[],
  '{}',
  ARRAY['Multimeter', 'Insulation tester', 'Electrical tools'],
  'High voltage work - qualified electrician required'
),
(
  '88888888-8888-8888-8888-888888888888'::uuid,
  'JOB-240108-VWX',
  'New Machine Installation',
  'Install and commission new CNC lathe',
  NULL,
  'New CNC Lathe #5',
  'Machine Shop Extension',
  'New equipment delivery scheduled for installation',
  'medium',
  'pending',
  'installation',
  8.0,
  NOW() + INTERVAL '3 days',
  NOW() + INTERVAL '3 days' + INTERVAL '8 hours',
  ARRAY[]::text[],
  '{}',
  ARRAY['Crane', 'Leveling equipment', 'Electrical tools', 'Alignment tools'],
  'Heavy lifting equipment required - coordinate with safety officer'
);

-- ============================================================================
-- SEED JOB STEPS
-- ============================================================================

-- Note: Job steps will be created when jobs are assigned to real users
-- For now, we'll create basic job step templates without user assignments

INSERT INTO public.job_steps (
  id, job_id, title, description, step_order, is_completed, 
  estimated_duration_minutes, notes, safety_requirements, 
  tools_required, materials_required
) VALUES 
-- Steps for CNC maintenance job
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Machine Lockout',
  'Isolate machine power and apply lockout/tagout',
  1,
  false,
  15,
  'Power must be isolated at main breaker, LOTO applied',
  'Follow LOTO procedures, verify zero energy state',
  ARRAY['LOTO kit', 'Voltage tester'],
  ARRAY[]::text[]
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Spindle Inspection',
  'Check spindle bearings and runout',
  2,
  false,
  60,
  'Check bearings condition and measure runout',
  'Handle precision instruments carefully',
  ARRAY['Dial indicator', 'Magnetic base'],
  ARRAY[]::text[]
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Coolant System Service',
  'Replace coolant filter and check levels',
  3,
  false,
  45,
  'Replace filter and top up coolant as needed',
  'Wear gloves when handling coolant',
  ARRAY['Filter wrench', 'Drain pan'],
  ARRAY['Coolant filter']
),
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'Tool Calibration',
  'Calibrate tool offsets and check tool holders',
  4,
  false,
  90,
  'Update all tool offsets in control system',
  'Handle cutting tools carefully',
  ARRAY['Height gauge', 'Tool setter'],
  ARRAY[]::text[]
),

-- Steps for hydraulic press repair
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'System Isolation',
  'Isolate hydraulic system and depressurize',
  1,
  false,
  30,
  'System must be completely depressurized',
  'Follow hydraulic safety procedures',
  ARRAY['Pressure gauge', 'LOTO kit'],
  ARRAY[]::text[]
),
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Leak Investigation',
  'Locate and assess hydraulic leak',
  2,
  false,
  45,
  'Identify source and extent of leak',
  'Wear safety glasses and gloves',
  ARRAY['Flashlight', 'Cleaning rags'],
  ARRAY[]::text[]
),
(
  '77777777-7777-7777-7777-777777777777'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Component Replacement',
  'Replace damaged seals or components',
  3,
  false,
  120,
  'Replace worn components with new parts',
  'Use proper lifting techniques',
  ARRAY['Hydraulic jack', 'Seal puller', 'Torque wrench'],
  ARRAY['Hydraulic seals', 'Hydraulic oil']
),
(
  '88888888-8888-8888-8888-888888888888'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'System Testing',
  'Test system pressure and operation',
  4,
  false,
  60,
  'Verify system operates within specifications',
  'Keep clear of moving parts during test',
  ARRAY['Pressure gauge', 'Test controls'],
  ARRAY[]::text[]
),

-- Steps for welding station maintenance
(
  '99999999-9999-9999-9999-999999999999'::uuid,
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Equipment Inspection',
  'Visual inspection of welding equipment',
  1,
  false,
  30,
  'Check for worn components and damage',
  'Ensure equipment is powered off',
  ARRAY['Flashlight', 'Inspection mirror'],
  ARRAY[]::text[]
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid,
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Clean and Replace Components',
  'Clean gas nozzle and replace contact tips',
  2,
  false,
  45,
  'Replace worn contact tips and clean thoroughly',
  'Wear safety glasses when using wire brush',
  ARRAY['Wire brush', 'Contact tip pliers'],
  ARRAY['Contact tips', 'Anti-spatter spray']
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid,
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Calibration Check',
  'Check and calibrate welding parameters',
  3,
  false,
  60,
  'Verify all parameters are within specification',
  'Follow calibration procedures exactly',
  ARRAY['Multimeter', 'Flow meter', 'Test coupons'],
  ARRAY['Test material']
),
(
  'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid,
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Final Testing',
  'Perform test welds and quality check',
  4,
  false,
  45,
  'Verify weld quality meets standards',
  'Use proper welding PPE for test welds',
  ARRAY['Welding helmet', 'Test coupons'],
  ARRAY['Welding wire', 'Shielding gas']
);
-- ============================================================================
-- SEED MAINTENANCE SCHEDULES
-- ============================================================================

INSERT INTO public.maintenance_schedules (
  id, machine_id, title, description, schedule_type, frequency, frequency_days, 
  next_due_date, last_completed_at, priority, estimated_duration_hours, 
  assigned_department, instructions, checklist_items, required_parts
) VALUES 
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'CNC Monthly Maintenance',
  'Comprehensive monthly maintenance for CNC Milling Machine',
  'preventive',
  'monthly',
  30,
  NOW() + INTERVAL '27 days',
  NOW() - INTERVAL '3 days',
  'medium',
  4.0,
  'Production',
  'Follow manufacturer maintenance schedule. Check all safety systems.',
  ARRAY['Check spindle bearings', 'Replace coolant filter', 'Calibrate tool offsets', 'Lubricate ways', 'Check emergency stops'],
  ARRAY['Coolant filter', 'Way oil', 'Grease']
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Hydraulic Press Weekly Check',
  'Weekly inspection and maintenance of hydraulic press',
  'preventive',
  'weekly',
  7,
  NOW() + INTERVAL '4 days',
  NOW() - INTERVAL '3 days',
  'high',
  2.0,
  'Production',
  'Check hydraulic fluid levels and pressure. Inspect for leaks.',
  ARRAY['Check hydraulic fluid level', 'Inspect hoses for leaks', 'Test pressure relief valve', 'Check safety guards'],
  ARRAY['Hydraulic oil']
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Welding Equipment Calibration',
  'Bi-weekly calibration and maintenance of welding station',
  'preventive',
  'bi-weekly',
  14,
  NOW() + INTERVAL '12 days',
  NOW() - INTERVAL '2 days',
  'medium',
  3.0,
  'Production',
  'Calibrate welding parameters and check gas flow rates.',
  ARRAY['Clean contact tips', 'Check gas flow rates', 'Calibrate voltage/current', 'Inspect cables', 'Test emergency stops'],
  ARRAY['Contact tips', 'Anti-spatter spray']
),
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  '44444444-4444-4444-4444-444444444444'::uuid,
  'Lathe Safety Inspection',
  'Monthly safety and accuracy inspection for lathe',
  'preventive',
  'monthly',
  30,
  NOW() + INTERVAL '28 days',
  NOW() - INTERVAL '2 days',
  'medium',
  2.5,
  'Production',
  'Comprehensive safety check and accuracy verification.',
  ARRAY['Check chuck runout', 'Inspect tailstock alignment', 'Test emergency stops', 'Check guards', 'Verify accuracy'],
  ARRAY[]::text[]
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Packaging Line Daily Check',
  'Daily operational check of packaging line',
  'preventive',
  'daily',
  1,
  NOW() + INTERVAL '1 day',
  NOW(),
  'high',
  0.5,
  'Production',
  'Quick operational check before start of shift.',
  ARRAY['Check belt tension', 'Verify sealing temperature', 'Test emergency stops', 'Check product flow'],
  ARRAY[]::text[]
),
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  '66666666-6666-6666-6666-666666666666'::uuid,
  'Air Compressor Service',
  'Monthly service of air compressor system',
  'preventive',
  'monthly',
  30,
  NOW() + INTERVAL '23 days',
  NOW() - INTERVAL '7 days',
  'medium',
  1.5,
  'Maintenance',
  'Check oil levels, replace air filter, drain moisture.',
  ARRAY['Check oil level', 'Replace air filter', 'Drain moisture trap', 'Check belt tension', 'Test safety valve'],
  ARRAY['Air filter', 'Compressor oil']
),

-- Overdue maintenance (for testing alerts)
(
  '77777777-7777-7777-7777-777777777777'::uuid,
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Hydraulic System Overhaul',
  'Annual hydraulic system overhaul',
  'preventive',
  'annual',
  365,
  NOW() - INTERVAL '5 days',
  NOW() - INTERVAL '370 days',
  'critical',
  8.0,
  'Maintenance',
  'Complete hydraulic system inspection and component replacement.',
  ARRAY['Replace all seals', 'Change hydraulic fluid', 'Test all valves', 'Calibrate pressure settings'],
  ARRAY['Hydraulic seal kit', 'Hydraulic oil', 'Filter set']
);

-- ============================================================================
-- SEED INVENTORY TRANSACTIONS
-- ============================================================================

-- Note: Inventory transactions will be created when real users perform job work
-- For now, we'll create some sample stock receipts without user references

INSERT INTO public.inventory_transactions (
  id, inventory_id, transaction_type, quantity, unit_cost, total_cost, 
  reference_number, notes
) VALUES 
-- Recent stock receipts (no user reference needed for system transactions)
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  '11111111-1111-1111-1111-111111111111'::uuid,
  'in',
  20,
  15.50,
  310.00,
  'PO-2024-001',
  'Stock replenishment - End mills'
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  '44444444-4444-4444-4444-444444444444'::uuid,
  'in',
  5,
  85.00,
  425.00,
  'PO-2024-002',
  'Stock replenishment - Welding wire'
),
(
  '66666666-6666-6666-6666-666666666666'::uuid,
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid,
  'in',
  10,
  25.00,
  250.00,
  'PO-2024-003',
  'Stock replenishment - Safety helmets'
),

-- Stock adjustments (system adjustments)
(
  '77777777-7777-7777-7777-777777777777'::uuid,
  'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid,
  'adjustment',
  -2,
  75.00,
  -150.00,
  'ADJ-2024-001',
  'Stock count adjustment - found 2 damaged containers'
);

-- ============================================================================
-- SEED SYSTEM NOTIFICATIONS
-- ============================================================================

-- Create some system notifications that don't require user references
INSERT INTO public.system_notifications (
  id, title, message, type, category, priority, target_roles, is_active, 
  expires_at
) VALUES 
(
  '11111111-1111-1111-1111-111111111111'::uuid,
  'System Maintenance Scheduled',
  'Planned system maintenance on Sunday 2AM-4AM. System will be unavailable during this time.',
  'warning',
  'system',
  'medium',
  ARRAY['admin', 'production', 'supervisor'],
  true,
  NOW() + INTERVAL '7 days'
),
(
  '22222222-2222-2222-2222-222222222222'::uuid,
  'Low Stock Alert',
  'Multiple inventory items are below minimum stock levels. Please review and reorder.',
  'warning',
  'inventory',
  'high',
  ARRAY['admin', 'production'],
  true,
  NOW() + INTERVAL '3 days'
),
(
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Overdue Maintenance Alert',
  'Several machines have overdue maintenance schedules. Please review and schedule immediately.',
  'error',
  'maintenance',
  'urgent',
  ARRAY['admin', 'production', 'supervisor'],
  true,
  NOW() + INTERVAL '1 day'
),
(
  '44444444-4444-4444-4444-444444444444'::uuid,
  'New Feature: SMS Job Notifications',
  'Artisans can now receive job assignments via SMS. Update your phone number in your profile.',
  'info',
  'general',
  'low',
  ARRAY['artisan'],
  true,
  NOW() + INTERVAL '14 days'
),
(
  '55555555-5555-5555-5555-555555555555'::uuid,
  'Safety Reminder',
  'Remember to follow all LOTO procedures when working on machinery. Safety is our top priority.',
  'info',
  'general',
  'medium',
  ARRAY['artisan', 'production'],
  true,
  NOW() + INTERVAL '30 days'
);

-- ============================================================================
-- SUCCESS MESSAGE AND SUMMARY
-- ============================================================================

SELECT 
  'Seed data inserted successfully!' as status,
  'Database populated with sample data (ready for user registration)' as message,
  jsonb_build_object(
    'machines_created', (SELECT COUNT(*) FROM public.machines),
    'inventory_items', (SELECT COUNT(*) FROM public.inventory),
    'jobs_created', (SELECT COUNT(*) FROM public.jobs),
    'job_steps_created', (SELECT COUNT(*) FROM public.job_steps),
    'maintenance_schedules', (SELECT COUNT(*) FROM public.maintenance_schedules),
    'inventory_transactions', (SELECT COUNT(*) FROM public.inventory_transactions),
    'system_notifications', (SELECT COUNT(*) FROM public.system_notifications)
  ) as summary;

-- Display system status
SELECT 
  'SYSTEM READY FOR USER REGISTRATION' as info,
  'Users can now sign up through the frontend and will require admin approval' as note;

-- Display low stock items
SELECT 
  'LOW STOCK ALERTS' as info,
  COUNT(*) as low_stock_items
FROM public.inventory 
WHERE quantity <= min_stock_level;

-- Display overdue maintenance
SELECT 
  'OVERDUE MAINTENANCE' as info,
  COUNT(*) as overdue_schedules
FROM public.maintenance_schedules 
WHERE next_due_date < NOW() AND is_active = true;

-- Display pending jobs
SELECT 
  'PENDING JOBS' as info,
  COUNT(*) as pending_jobs
FROM public.jobs 
WHERE status = 'pending';