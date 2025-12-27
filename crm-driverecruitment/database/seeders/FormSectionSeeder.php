<?php

namespace Database\Seeders;

use App\Models\FormSection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FormSectionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $sections = [
            'candidate_details'                               => 'Candidate Details',
            'driver_profile'                                  => 'Driver Profile',
            'warehouse_profile'                               => 'Warehouse Profile',
            'traffic_management'                              => 'Traffic Management',
            'roller_operator_competency'                      => 'Roller Operator Competency',
            'dump_truck_operator_competency'                  => 'Dump Truck Operator Competency',
            'digger_excavator_operator_competency'            => 'Digger Excavator Operator Competency',
            'commercial_residential_construction_competency'  => 'Commercial Residential Construction Competency',
            'front_of_house_hospitality'                      => 'Front of House Hospitality',
            'back_of_house_hospitality_catering'              => 'Back of House Hospitality & Catering',
            'welder_fabricator_competency'                    => 'Welder Fabricator Competency',
            'cnc_machine_operator_competency'                 => 'CNC Machine Operator Competency',
            'drain_layer_labourer'                            => 'Drain Layer Labourer',
            'concrete_skilled_labour'                         => 'Concrete Skilled Labour',
            'cleaner_competency'                              => 'Cleaner Competency',
        ];

        foreach ($sections as $key => $value) {
            FormSection::updateOrCreate(
                ['key' => $key],
                ['label' => $value]
            );
        }

        $this->command->info('Form sections seeded successfully!');
    }
}
