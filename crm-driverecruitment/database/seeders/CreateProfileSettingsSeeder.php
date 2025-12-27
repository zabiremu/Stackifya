<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateProfileSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $YES_NO   = [['label' => 'Yes', 'value' => 'yes'], ['label' => 'No', 'value' => 'no']];
        $BASIC_PPE = [
            ['label' => 'Boots',    'value' => 'Boots'],
            ['label' => 'Hard hat', 'value' => 'Hard hat'],
            ['label' => 'Earmuffs', 'value' => 'Earmuffs'],
            ['label' => 'Gloves',   'value' => 'Gloves'],
            ['label' => 'Glasses',  'value' => 'Glasses'],
            ['label' => 'High Viz', 'value' => 'High Viz'],
        ];

        $A0A4 = [
            ['label' => 'A0 – Unfamiliar / Untested', 'value' => 'A0'],
            ['label' => 'A1 – Entry Level – Minimal competency', 'value' => 'A1'],
            ['label' => 'A2 – Trainee – May require supervision', 'value' => 'A2'],
            ['label' => 'A3 – Competent – Skilled & capable', 'value' => 'A3'],
            ['label' => 'A4 – Expert – Can interpret plans & lead a crew', 'value' => 'A4'],
        ];
        $YEARS_5 = [
            ['label' => '1 Year', 'value' => '1'],
            ['label' => '2 Years', 'value' => '2'],
            ['label' => '3 Years', 'value' => '3'],
            ['label' => '4 Years', 'value' => '4'],
            ['label' => '5+ Years', 'value' => '5+'],
        ];

        $TEMPLATES = [
            'candidate_details' => [
                'sections' => 'candidate_details',
                'fields' => [
                    ['type' => 'text', 'name' => 'first_name', 'label' => 'First Name', 'required' => true],
                    ['type' => 'text', 'name' => 'middle_name', 'label' => 'Middle Name'],
                    ['type' => 'text', 'name' => 'last_name', 'label' => 'Last Name', 'required' => true],
                    ['type' => 'tel', 'name' => 'phone_number', 'label' => 'Phone Number'],
                    ['type' => 'email', 'name' => 'driver_profile_email', 'label' => 'Email'],
                    ['type' => 'text', 'name' => 'street_address', 'label' => 'Street Address', 'required' => true],
                    ['type' => 'text', 'name' => 'city', 'label' => 'City', 'required' => true],
                    ['type' => 'text', 'name' => 'town', 'label' => 'Town / Suburb', 'required' => true],
                    ['type' => 'text', 'name' => 'postal_code', 'label' => 'Postal Code'],
                    ['type' => 'number', 'name' => 'driver_profile_salary', 'label' => 'Salary Expectation per Hour ($)', 'required' => true],
                    ['type' => 'date', 'name' => 'driver_profile_date_of_birth', 'label' => 'Date of Birth', 'required' => true],
                    ['type' => 'text', 'name' => 'next_of_kin_name', 'label' => 'Next of Kin Name', 'required' => true],
                    ['type' => 'text', 'name' => 'next_of_kin_phone_number', 'label' => 'Next of Kin Phone Number', 'required' => true],
                    ['type' => 'file', 'name' => 'candidate_image', 'label' => 'Candidate Image', 'required' => true, 'accept' => 'image/*'],
                    ['type' => 'file', 'name' => 'driver_license_front', 'label' => "Driver's License (Front)", 'required' => true, 'accept' => 'image/*'],
                    ['type' => 'file', 'name' => 'driver_license_back', 'label' => "Driver's License (Back)", 'required' => true, 'accept' => 'image/*'],
                    ['type' => 'file', 'name' => 'visa_upload', 'label' => 'Visa (if applicable)', 'accept' => 'image/*,application/pdf'],
                    ['type' => 'file', 'name' => 'candidate_cv', 'label' => 'CV', 'accept' => '.pdf,.doc,.docx'],
                    ['type' => 'file', 'name' => 'passport_or_birth_cert', 'label' => 'Passport or Birth Certificate', 'accept' => 'image/*,application/pdf'],
                    ['type' => 'file', 'name' => 'other_documents', 'label' => 'Other Documents (multiple allowed)', 'accept' => 'image/*,application/pdf', 'multiple' => true],
                    ['type' => 'radio', 'name' => 'own_transport', 'label' => 'Own Transport', 'required' => true, 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'basic_ppe', 'label' => 'Basic PPE – What do you have?', 'required' => true, 'options' => $BASIC_PPE],
                ],
            ],
            'driver_profile' => [
                'sections' => 'driver_profile',
                'fields' => [
                    ['type' => 'radio', 'name' => 'driver_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'driver_license_class', 'label' => 'Class of License', 'required' => true, 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Class 1',
                        'Class 2',
                        'Class 4',
                        'Class 5',
                        'Class 6',
                        'B-Train',
                        'Semi',
                        'Truck & Trailer'
                    ])],
                    ['type' => 'checkbox', 'name' => 'driver_experience', 'label' => 'Driving Experience / Vehicle Types', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Container / Scully Work',
                        'Swing Lift Driving',
                        'Chilled / Frozen Trucks',
                        'Hiab',
                        'Wheels / Tracks / Rollers',
                        'Forklift Licence',
                        'F Endorsement',
                        'OSH Certificate',
                        'DG Licence'
                    ])],
                    ['type' => 'checkbox', 'name' => 'driver_industry_experience', 'label' => 'Industry Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Tanker',
                        'Metro',
                        'Linehaul',
                        'General Freight'
                    ])],
                    ['type' => 'radio', 'name' => 'driver_years_experience', 'label' => 'Years of Experience', 'options' => $YEARS_5, 'required' => true],
                    ['type' => 'checkbox', 'name' => 'driver_gearbox_experience', 'label' => 'Gearbox Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Road Ranger',
                        'Manual',
                        'Auto & Manual',
                        'Truck & Trailer'
                    ])],
                    ['type' => 'checkbox', 'name' => 'driver_construction_experience', 'label' => 'Construction Experience & Certifications', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Civil Construction',
                        'Site Safe',
                        'Construct Safe',
                        'Digger Operator',
                        'Loader Operator',
                        'Articulated Dump Truck',
                        'Roller Operator',
                        'Telehandler',
                        'Hiab / Crane Operator',
                        'Dogman'
                    ])],
                    ['type' => 'text', 'name' => 'driver_work_history_company_1', 'label' => 'Work History – Company 1'],
                    ['type' => 'text', 'name' => 'driver_work_history_company_2', 'label' => 'Work History – Company 2'],
                ],
            ],
            'warehouse_profile' => [
                'sections' => 'warehouse_profile',
                'fields' => [
                    ['type' => 'radio', 'name' => 'wh_years_experience', 'label' => 'Years of Experience', 'options' => $YEARS_5, 'required' => true],
                    ['type' => 'checkbox', 'name' => 'wh_competencies', 'label' => 'Competencies in Previous Role', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Can lift 10–20kgs',
                        'Furniture Removal',
                        'Yardman Work',
                        'Wrapping Pallets',
                        'Forklift Work (Unloading & Loading)',
                        'Counterbalance & Reach Experience',
                        'Freight Sorting',
                        'Chiller Work',
                        'Devanning',
                        'Pick Packing',
                        'Loading Vans/Trucks',
                        'Unloading Vans/Trucks',
                        'Delivery Labouring',
                        'Courier Driver – Class 1'
                    ])],
                    ['type' => 'radio', 'name' => 'wh_forklift_license', 'label' => 'Forklift Operating License / Certification', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'wh_forklift_endorsements', 'label' => 'Endorsements/Certificates', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'F Endorsement',
                        'OSH Certificate'
                    ])],
                    ['type' => 'checkbox', 'name' => 'wh_forklift_types', 'label' => 'Forklift Types', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Counterbalance',
                        'Reach'
                    ])],
                    ['type' => 'text', 'name' => 'wh_years_forklift_experience', 'label' => 'Years of Forklift Experience'],
                    ['type' => 'radio', 'name' => 'wh_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'radio', 'name' => 'iea_physically_fit', 'label' => 'Physically fit to perform job duties?', 'options' => $YES_NO, 'required' => true],
                    ['type' => 'text', 'name' => 'iea_max_lift', 'label' => 'Maximum weight you can safely lift (if Yes)'],
                    ['type' => 'textarea', 'name' => 'iea_injury_notes', 'label' => 'Injuries or limitations (if No)', 'rows' => 3],
                ],
            ],
            'traffic_management' => [
                'sections' => 'traffic_management',
                'fields' => [
                    ['type' => 'checkbox', 'name' => 'tm_experience', 'label' => 'Traffic Management Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Unqualified Traffic Controller (No Experience)',
                        'TTM Worker',
                        'TMO (Practicing / STMS)',
                        'Traffic Management Experience (Qualified)'
                    ])],
                ],
            ],
            'roller_operator_competency' => [
                'sections' => 'roller_operator_competency',
                'fields' => [
                    ['type' => 'text', 'name' => 'roller_name', 'label' => 'Name'],
                    ['type' => 'date', 'name' => 'roller_date', 'label' => 'Date'],
                    ['type' => 'text', 'name' => 'roller_years_on_machine', 'label' => 'Years on Machine'],
                    ['type' => 'radio', 'name' => 'roller_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'roller_types', 'label' => 'Roller Types / Sizes', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Single Drum',
                        'Double Drum',
                        '3 Point Static',
                        'Pneumatic Tyre',
                        '0–4 Ton (Bomag)',
                        '4–8 Ton',
                        '8–16 Ton',
                        '16–20 Ton',
                        '20 Ton +'
                    ])],
                    ['type' => 'checkbox', 'name' => 'roller_drum_types', 'label' => 'Drum Types', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Smooth Drum',
                        'Pad Foot',
                        'Multi Wheel',
                        'Remote Operated',
                        'Dual Steer'
                    ])],
                    ['type' => 'checkbox', 'name' => 'roller_makes', 'label' => 'Vehicle Manufacturers', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'CAT',
                        'Dynapac',
                        'Bomag',
                        'Hamm',
                        'Other'
                    ])],
                    ['type' => 'checkbox', 'name' => 'roller_knowledge', 'label' => 'Knowledge & Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Bulk Earthworks',
                        'Static Roll to Set Lift Height',
                        'Vibe Roll to Set Lift Height',
                        'Use Pad Foot to Break Rock',
                        'Understands Use of Water',
                        'Understands Compaction Requirements',
                        'Chip Seal Finishing',
                        'Pavement Preparation M4',
                        'Asphalt Finishing',
                        'Pavement Repairs',
                        'Cycleways / Footpaths',
                        'Can Roll Within Curb Lines',
                        'Cross-Sectional Drawings',
                        'Operate 400kg Plate Compactor',
                        'Operate Remote-Controlled Drum Roller'
                    ])],
                    ['type' => 'checkbox', 'name' => 'roller_sop', 'label' => 'Safe Operating Practices', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Set up Plant Operating Zone',
                        'Permits to Dig / Penetrate',
                        'Safe Operating Procedures',
                        'Pre-Start on Machine',
                        'Exclusion Zones',
                        'Shoring Installation',
                        'Bench Excavations (SWMS)',
                        'Vehicle Movement Plan',
                        'Service Plan with Surveyor'
                    ])],
                    ['type' => 'checkbox', 'name' => 'roller_specialised', 'label' => 'Specialised Techniques', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Overlap Passes',
                        'Live Edge Rolling 45º',
                        'Cross Lock Rolling',
                        'Working on Gradient',
                        'Use of MDNN / Nuke',
                        'Use of Clegg',
                        'Compaction QA'
                    ])],
                ],
            ],
            'dump_truck_operator_competency' => [
                'sections' => 'dump_truck_operator_competency',
                'fields' => [
                    ['type' => 'text', 'name' => 'dump_name', 'label' => 'Name'],
                    ['type' => 'date', 'name' => 'dump_date', 'label' => 'Date'],
                    ['type' => 'text', 'name' => 'dump_years_on_trucks', 'label' => 'Years on Trucks'],
                    ['type' => 'radio', 'name' => 'dump_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'dump_types', 'label' => 'Dumper Types', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Articulated Dump Truck (ADT)',
                        'Front Dumper / Tipper',
                        'Swivel Dumper',
                        'Push Out Dumper',
                        'Trailered Dumper'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_sizes', 'label' => 'Vehicle Size / Tonnes', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        '10–20 Ton',
                        '20–30 Ton',
                        '30–40 Ton',
                        '40 Ton+ (Mining)'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_makes', 'label' => 'Manufacturers', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Hydrema',
                        'Moxy',
                        'Volvo',
                        'Komatsu',
                        'Terex',
                        'Bell',
                        'CAT',
                        'Doosan / Develon',
                        'Liebherr',
                        'John Deere'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_knowledge', 'label' => 'Knowledge & Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Bulk Earthworks',
                        'Place / Spread Material to Height',
                        'Work in Wet Conditions',
                        'Long Distance Reverse',
                        'Tip on Steep Gradient',
                        'Travel Up / Down Gradient',
                        'Reverse Using Spotter / MPC',
                        'Reverse with Mirrors / Camera',
                        'Reverse to Live Edge',
                        'Reverse Trailer with Mirrors / Camera'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_site_mgmt', 'label' => 'Stockpile & Site Management', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Load to Stockpile',
                        'Ramp on Stockpile',
                        'Maintain Communication',
                        'Vehicle Movement Plan (VMP)'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_env', 'label' => 'Construction & Environmental Works', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'SRP Construction',
                        'DB Construction',
                        'Environmental Works',
                        'Build Bunds for Water Control',
                        'Silt Fence Trenching',
                        'Muck Outs',
                        'Stream Diversions'
                    ])],
                    ['type' => 'checkbox', 'name' => 'dump_sop', 'label' => 'Safe Operating Practices', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Plant Operating Zone',
                        'Flag Wide / Over-Dim Load',
                        'Pre-Start on Machine',
                        'Exclusion Zones',
                        'Secure Loads / Restraints',
                        'Tier Weights & GVMs',
                        'Work with Load Pilot',
                        'Understand Load Scales',
                        'Load Distribution',
                        'Work Near Bench Excavations'
                    ])],
                ],
            ],
            'digger_excavator_operator_competency' => [
                'sections' => 'digger_excavator_operator_competency',
                'fields' => [
                    ['type' => 'text', 'name' => 'digger_name', 'label' => 'Name'],
                    ['type' => 'date', 'name' => 'digger_date', 'label' => 'Date'],
                    ['type' => 'text', 'name' => 'digger_years_on_machine', 'label' => 'Years on Machine'],
                    ['type' => 'radio', 'name' => 'digger_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'digger_types', 'label' => 'Digger Types / Attachments', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Tracked Digger',
                        'Wheeled Digger',
                        'Spider Digger',
                        'Back Hoe',
                        'Rock Bucket',
                        'Grading Bucket',
                        'Rip Pick',
                        'Grading Beam',
                        'Auger Attachment',
                        'Plate Compactor',
                        'Grapple Attachment',
                        'Long Reach',
                        'Breaker / Hammer',
                        'Tilt Rotator',
                        'Thumb Hi Rail'
                    ])],
                    ['type' => 'checkbox', 'name' => 'digger_size', 'label' => 'Machine Size', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        '0–10 Ton',
                        '10–20 Ton',
                        '20–35 Ton',
                        '35–70 Ton'
                    ])],
                    ['type' => 'checkbox', 'name' => 'digger_knowledge', 'label' => 'Knowledge & Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Bulk Earthworks',
                        'Place / Spread Material',
                        'Load Dumpers',
                        'Load Road Truck & Trailers',
                        'Cut Batters',
                        'Grade Materials / Chase Layers',
                        'Stockpile Management',
                        'Build Ramp to Work from Stockpile',
                        'Receive & Pull Up Materials',
                        'Trenching / Back Filling',
                        'Maintain Trench Height',
                        'Cross-Sectional Drawings',
                        'Plant Operating Zone',
                        'Permits to Dig / Penetrate',
                        'Safe Operating Procedures',
                        'Sling Loads from Digger',
                        'Shoring Installation',
                        'Bench Excavations (SWMS)',
                        'Vehicle Movement Plan',
                        'Service Plan with Surveyor',
                        'SRP Construction',
                        'DB Construction',
                        'Environmental Works',
                        'Build Bunds / Silt Fence Trenching / Stream Diversions',
                        'Drainage, Swales, Culverts, Pads, Foundations – within 20mm of Design',
                        'Coordinate Surveyor Set Out, Topcon / Leica / Trimble / GPS'
                    ])],
                ],
            ],
            'commercial_residential_construction_competency' => [
                'sections' => 'commercial_residential_construction_competency',
                'fields' => [
                    ['type' => 'text', 'name' => 'construction_form_name', 'label' => 'Form Name / Position'],
                    ['type' => 'date', 'name' => 'construction_form_date', 'label' => 'Date'],
                    ['type' => 'text', 'name' => 'construction_years_in_trade', 'label' => 'Years in Trade'],
                    ['type' => 'radio', 'name' => 'construction_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'construction_tools', 'label' => 'Tools / Competency', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Electric Drill',
                        'Impact Driver',
                        'Hammer / Breaker Drill',
                        'Belt Sander',
                        'Angle Grinder',
                        'Circular / Skill Saw',
                        'Drop Saw',
                        'Drill Press',
                        'Bench / Table Saw',
                        'Bench Grinder',
                        'Nail Gun',
                        'Planer / Router',
                        'Sabre Saw'
                    ])],
                    ['type' => 'checkbox', 'name' => 'construction_experience', 'label' => 'Construction Experience', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Foundation / Excavation Set Out',
                        'Pile Foundations',
                        'Concrete Block / Slab',
                        'Underpinning',
                        'Formwork Systems',
                        'Steel Fixing / Reinforcing',
                        'Steel Mesh Installation',
                        'Rebar Fixing / Bending / Caging',
                        'Precast Panel Preparation',
                        'Metal Framing / Rondo / Suspended Framing',
                        'Timber Framing',
                        'Ceiling Systems',
                        'Longrun / Colour Steel / Zincalume',
                        'Roofing / Membranes / Flashing',
                        'Weatherboard / Timber / Linear / Battens / Flashings',
                        'Exteriors & Cladding',
                        'Sheet Panel Systems',
                        'Window Installation',
                        'Fascia / Soffits',
                        'Gib Board Systems / Skirtings / Architraves / Scotia',
                        'Interiors & Linings / Veneer / Plywood / Door Hanging / Fire Door Installation',
                        'Security Doors / Lock / Hinges / Door Handles',
                        'Concrete Slabs / Placing & Finishing',
                        'Commercial / Residential Carpentry',
                        'Interior / Joinery Carpentry',
                        'Framing Carpentry',
                        'Precast Carpentry'
                    ])],
                ],
            ],
            'front_of_house_hospitality' => [
                'sections' => 'front_of_house_hospitality',
                'fields' => [
                    ['type' => 'text', 'name' => 'foh_form_name', 'label' => 'Form Name / Position'],
                    ['type' => 'date', 'name' => 'foh_form_date', 'label' => 'Date'],
                    ['type' => 'text', 'name' => 'foh_years_in_trade', 'label' => 'Years in Trade'],
                    ['type' => 'radio', 'name' => 'foh_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'checkbox', 'name' => 'foh_uniform', 'label' => 'Uniform Requirements (All FOH Roles)', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Black dress pants',
                        'Black button-up shirt',
                        'Black closed toe shoes',
                        'Hair tied up and back',
                        'Facial hair trimmed and tidy',
                        'Offensive tattoos covered',
                        'Facial piercings removed (if possible)',
                        'No low-hanging earrings or bracelets',
                        'Good personal hygiene'
                    ])],
                    ['type' => 'text', 'name' => 'barista_how_long', 'label' => 'Barista – How long making coffee?'],
                    ['type' => 'text', 'name' => 'barista_volume', 'label' => 'Barista – Coffees per hour/day?'],
                    ['type' => 'text', 'name' => 'barista_env', 'label' => 'Barista – Environments worked (Cafe / Coffee Cart)'],
                    ['type' => 'radio', 'name' => 'barista_coffee_art', 'label' => 'Barista – Coffee art', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'barista_grinder', 'label' => 'Barista – Manage grinder', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'barista_pos', 'label' => 'Barista – POS service', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'bar_staff_env', 'label' => 'Bar Staff – Environments (Nightclub / Pub / Gastro Bar / Restaurant / Cafe / Events)'],
                    ['type' => 'radio', 'name' => 'bar_staff_cocktail', 'label' => 'Cocktail knowledge', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'bar_staff_licensing', 'label' => 'Understands licensing laws', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'bar_staff_tools', 'label' => 'Experience using', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Taps',
                        'Speed pourers',
                        'Nip pourers'
                    ])],
                    ['type' => 'radio', 'name' => 'bar_staff_pos', 'label' => 'POS service', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'duty_manager_cert_no', 'label' => 'Duty Manager – Current Manager’s Certificate / Number'],
                    ['type' => 'text', 'name' => 'duty_manager_license_held_for', 'label' => 'Duty Manager – License held for'],
                    ['type' => 'text', 'name' => 'duty_manager_work_history', 'label' => 'Duty Manager – Work history'],
                    ['type' => 'radio', 'name' => 'duty_manager_licensing', 'label' => 'Understands liquor licensing laws', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'restaurant_work_history', 'label' => 'Restaurant Service – Work history & duration'],
                    ['type' => 'radio', 'name' => 'restaurant_silver_service', 'label' => 'Restaurant – Silver service', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'restaurant_tables', 'label' => 'Restaurant – # tables managed per section'],
                    ['type' => 'radio', 'name' => 'restaurant_wine_service', 'label' => 'Wine service experience', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'cafe_can_make_coffee', 'label' => 'Cafe Staff – Can make coffee?', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'cafe_roles', 'label' => 'Cafe Staff – Roles covered'],
                    ['type' => 'radio', 'name' => 'cafe_food_prep', 'label' => 'Cafe Staff – Food prep/kitchen work?', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'event_work_history', 'label' => 'Event Staff – Work history & employer'],
                    ['type' => 'text', 'name' => 'event_roles', 'label' => 'Event Staff – Roles covered'],
                ],
            ],
            'back_of_house_hospitality_catering' => [
                'sections' => 'back_of_house_hospitality_catering',
                'fields' => [
                    ['type' => 'radio', 'name' => 'boh_competency_level', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'chef_years', 'label' => 'Chef – Years as a chef'],
                    ['type' => 'text', 'name' => 'chef_qualified', 'label' => 'Chef – Qualified or self-taught?'],
                    ['type' => 'text', 'name' => 'chef_work_history', 'label' => 'Chef – Work history'],
                    ['type' => 'text', 'name' => 'chef_styles', 'label' => 'Chef – Styles managed (Restaurant / Rest Home / Bulk Cooking / Cafe)'],
                    ['type' => 'text', 'name' => 'chef_dietary', 'label' => 'Chef – Understand dietary needs? (Explain)'],
                    ['type' => 'checkbox', 'name' => 'chef_uniform', 'label' => 'Chef – Uniform', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Chef Jacket',
                        'Buttons',
                        'Chef Pants',
                        'Neckerchief',
                        'Headwear',
                        'Closed-toe footwear'
                    ])],
                    ['type' => 'radio', 'name' => 'chef_own_knives', 'label' => 'Chef – Own knives?', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'chef_sole_charge', 'label' => 'Chef – Can work sole charge?', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'chef_happy_dishes', 'label' => 'Chef – Happy to do dishes?', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'catering_experience', 'label' => 'Catering Assistant – Experience & employer'],
                    ['type' => 'radio', 'name' => 'catering_food_prep', 'label' => 'Food prep experience', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'catering_cooked_for_service', 'label' => 'Cooked food for service', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'catering_manage_section', 'label' => 'Can manage a section?', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'catering_happy_dishes', 'label' => 'Happy doing dishes?', 'options' => $YES_NO],
                    ['type' => 'radio', 'name' => 'kh_experienced', 'label' => 'Kitchen Hand / Porter – Experienced?', 'options' => $YES_NO],
                    ['type' => 'text', 'name' => 'kh_work_history', 'label' => 'Kitchen Hand / Porter – Work history'],
                    ['type' => 'radio', 'name' => 'kh_understands_role', 'label' => 'Understands Kitchen Hand requirements?', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'boh_uniform', 'label' => 'Uniform for Back of House', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Black pants',
                        'Black T-shirt / Polo top (no logos/rips)',
                        'Clean black closed-toe shoes',
                        'Trimmed facial hair',
                        'Hair tied back',
                        'Personal hygiene maintained'
                    ])],
                ],
            ],
            'welder_fabricator_competency' => [
                'sections' => 'welder_fabricator_competency',
                'fields' => [
                    ['type' => 'checkbox', 'name' => 'welder_technical', 'label' => 'Technical Skills', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Welding processes (MIG, TIG, etc.)',
                        'Blueprint and technical drawing reading',
                        'Metal fabrication (cutting, shaping, assembly)',
                        'Material knowledge (Steel, Aluminum, etc.)',
                        'Tool operation (grinders, drills)'
                    ])],
                    ['type' => 'checkbox', 'name' => 'welder_safety', 'label' => 'Safety & Quality', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Adherence to safety protocols & PPE use',
                        'Quality control & weld inspection',
                        'Troubleshooting & problem-solving'
                    ])],
                    ['type' => 'checkbox', 'name' => 'welder_soft_skills', 'label' => 'Soft Skills', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Attention to detail & precision',
                        'Physical stamina',
                        'Effective team communication'
                    ])],
                    ['type' => 'radio', 'name' => 'welder_own_transport', 'label' => 'Own Transport', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'welder_ppe', 'label' => 'Basic PPE – What do you have?', 'options' => $BASIC_PPE],
                    ['type' => 'radio', 'name' => 'welder_competency', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'welder_places_done', 'label' => 'Name two places you have performed the above'],
                ],
            ],
            'cnc_machine_operator_competency' => [
                'sections' => 'cnc_machine_operator_competency',
                'fields' => [
                    ['type' => 'checkbox', 'name' => 'cnc_technical', 'label' => 'Technical Skills', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Machine Setup and Operation',
                        'Basic G-code and M-code Programming',
                        'Blueprint and Specification Reading',
                        'Use of Precision Measuring Tools (Calipers, Micrometers)',
                        'Tooling Selection'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cnc_safety', 'label' => 'Safety & Quality', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Adherence to Machine Safety Procedures',
                        'Quality Control and In-process Inspections',
                        'Routine Machine Maintenance and Troubleshooting'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cnc_soft_skills', 'label' => 'Soft Skills', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Attention to Detail and Precision',
                        'Problem-Solving',
                        'Efficient Time Management'
                    ])],
                    ['type' => 'radio', 'name' => 'cnc_own_transport', 'label' => 'Own Transport', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'cnc_ppe', 'label' => 'Basic PPE – What do you have?', 'options' => $BASIC_PPE],
                    ['type' => 'radio', 'name' => 'cnc_competency', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'cnc_places_done', 'label' => 'Name two places you have performed the above'],
                ],
            ],
            'drain_layer_labourer' => [
                'sections' => 'drain_layer_labourer',
                'fields' => [
                    ['type' => 'checkbox', 'name' => 'drain_core_duties', 'label' => 'Core Duties', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Digging trenches and holes (manually and with machinery)',
                        'Moving and transporting materials (pipes, gravel, soil)',
                        'Assisting with the placement and alignment of pipes',
                        'Sealing joints and backfilling trenches',
                        'Maintaining and cleaning tools and equipment',
                        'Following directions from the drain layer or foreman'
                    ])],
                    ['type' => 'checkbox', 'name' => 'drain_knowledge', 'label' => 'Essential Knowledge', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Basic understanding of drainage principles',
                        'Awareness of common materials (PVC, concrete)',
                        'Recognition of proper pipe gradients and angles',
                        'Knowledge of basic construction and safety terms'
                    ])],
                    ['type' => 'checkbox', 'name' => 'drain_safety', 'label' => 'Safety and Regulations', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Strict adherence to site safety rules',
                        'Correct use of PPE',
                        'Knowledge of trenching and excavation safety (e.g., shoring)',
                        'Awareness of underground utilities',
                        'Hazard identification and reporting'
                    ])],
                    ['type' => 'checkbox', 'name' => 'drain_soft_skills', 'label' => 'Physical and Soft Skills', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Physical fitness and strength',
                        'Stamina for long hours and weather',
                        'Strong communication and teamwork',
                        'Problem-solving and adaptability',
                        'Punctuality and reliability'
                    ])],
                    ['type' => 'radio', 'name' => 'drain_own_transport', 'label' => 'Own Transport', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'drain_ppe', 'label' => 'Basic PPE – What do you have?', 'options' => $BASIC_PPE],
                    ['type' => 'radio', 'name' => 'drain_competency', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'drain_places_done', 'label' => 'Name two places you have performed the above'],
                ],
            ],
            'concrete_skilled_labour' => [
                'sections' => 'concrete_skilled_labour',
                'fields' => [
                    ['type' => 'text', 'name' => 'concrete_name', 'label' => 'Name'],
                    ['type' => 'date', 'name' => 'concrete_date', 'label' => 'Date'],
                    ['type' => 'checkbox', 'name' => 'concrete_knowledge', 'label' => 'Knowledge', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Knows types of concrete',
                        'Understands curing and admixtures'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_prep_formwork', 'label' => 'Preparation & Formwork', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Sets up forms correctly',
                        'Places and ties reinforcement properly'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_mixing_pouring', 'label' => 'Mixing & Pouring', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Mixes and pours concrete correctly',
                        'Uses correct water-cement ratio'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_finishing', 'label' => 'Finishing', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Applies floated/trowelled finish',
                        'Produces non-slip broom finish'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_tools', 'label' => 'Tools & Equipment', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Uses and maintains tools safely'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_hs', 'label' => 'Health & Safety', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Wears PPE',
                        'Follows safe work practices'
                    ])],
                    ['type' => 'checkbox', 'name' => 'concrete_quality', 'label' => 'Quality', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Identifies and corrects defects'
                    ])],
                    ['type' => 'text', 'name' => 'concrete_comments', 'label' => 'Comments'],
                    ['type' => 'radio', 'name' => 'concrete_own_transport', 'label' => 'Own Transport', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'concrete_ppe', 'label' => 'Basic PPE – What do you have?', 'options' => $BASIC_PPE],
                    ['type' => 'radio', 'name' => 'concrete_competency', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'concrete_places_done', 'label' => 'Name two places you have performed the above'],
                ],
            ],
            'cleaner_competency' => [
                'sections' => 'cleaner_competency',
                'fields' => [
                    ['type' => 'text', 'name' => 'cleaner_name', 'label' => 'Name'],
                    ['type' => 'checkbox', 'name' => 'cleaner_knowledge', 'label' => 'Knowledge', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Knows cleaning products and safe use',
                        'Understands cleaning procedures for different surfaces',
                        'Follows hygiene and infection control practices'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cleaner_techniques', 'label' => 'Cleaning Techniques', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Sweeps, vacuums, and mops floors correctly',
                        'Cleans and sanitizes bathrooms and kitchens',
                        'Dusts and wipes surfaces properly'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cleaner_waste', 'label' => 'Waste Management', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Collects and disposes of rubbish correctly',
                        'Segregates recyclables and waste',
                        'Maintains cleaning equipment and storage'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cleaner_hs', 'label' => 'Health & Safety', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Wears appropriate PPE',
                        'Handles chemicals safely',
                        'Reports hazards and unsafe conditions'
                    ])],
                    ['type' => 'checkbox', 'name' => 'cleaner_efficiency', 'label' => 'Efficiency & Reliability', 'options' => array_map(fn($s) => ['label' => $s, 'value' => $s], [
                        'Completes tasks on time',
                        'Follows schedules consistently',
                        'Works independently with minimal supervision'
                    ])],
                    ['type' => 'radio', 'name' => 'cleaner_own_transport', 'label' => 'Own Transport', 'options' => $YES_NO],
                    ['type' => 'checkbox', 'name' => 'cleaner_ppe', 'label' => 'Basic PPE – What do you have?', 'options' => $BASIC_PPE],
                    ['type' => 'radio', 'name' => 'cleaner_competency', 'label' => 'Competency (A0–A4)', 'options' => $A0A4],
                    ['type' => 'text', 'name' => 'cleaner_places_done', 'label' => 'Name two places you have performed the above'],
                ],
            ],
        ];

        foreach ($TEMPLATES as $key => $template) {
            DB::table('create_profile_settings_presets')->insert([
                'sections'   => $template['sections'],
                'schema'     => json_encode($template['fields']), // store as JSON
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
