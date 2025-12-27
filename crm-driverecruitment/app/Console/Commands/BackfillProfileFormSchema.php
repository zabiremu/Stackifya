<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class BackfillProfileFormSchema extends Command
{
    protected $signature = 'profiles:backfill-schema';
    protected $description = 'Create schema JSON from legacy sections for create_profile_settings';

    public function handle(): int
    {
        $rows = DB::table('create_profile_settings')->select('id','sections','schema')->get();

        $TEMPLATES = [
            'driver_profile' => [
                'key' => 'driver_profile',
                'title' => 'Driver Profile',
                'fields' => [
                    ['type'=>'text',  'name'=>'first_name',  'label'=>'First Name','required'=>true],
                    ['type'=>'text',  'name'=>'last_name',   'label'=>'Last Name','required'=>true],
                    ['type'=>'tel',   'name'=>'phone_number','label'=>'Phone','required'=>true],
                    ['type'=>'email', 'name'=>'driver_profile_email','label'=>'Email'],
                    ['type'=>'date',  'name'=>'driver_profile_date_of_birth','label'=>'Date of Birth'],
                    ['type'=>'checkbox','name'=>'basic_ppe','label'=>'Basic PPE','options'=>[
                        ['label'=>'Boots','value'=>'Boots'],
                        ['label'=>'Hard hat','value'=>'Hard hat'],
                        ['label'=>'Gloves','value'=>'Gloves'],
                        ['label'=>'Glasses','value'=>'Glasses'],
                        ['label'=>'High Viz','value'=>'High Viz'],
                    ]],
                ],
            ],
            'warehouse_profile' => [
                'key' => 'warehouse_profile',
                'title' => 'Warehouse Profile',
                'fields' => [
                    ['type'=>'number','name'=>'wh_years_experience','label'=>'Years experience'],
                    ['type'=>'checkbox','name'=>'wh_competencies','label'=>'Competencies','options'=>[
                        ['label'=>'Pick Packing','value'=>'Pick Packing'],
                        ['label'=>'Wrapping Pallets','value'=>'Wrapping Pallets'],
                        ['label'=>'Forklift Work','value'=>'Forklift Work (Unloading & Loading)'],
                    ]],
                ],
            ],
            // add more section defaults here (traffic_management, roller_operator, digger_excavator, etc.)
        ];

        foreach ($rows as $r) {
            if (!empty($r->schema)) continue; // already migrated

            $sections = [];
            try {
                $sections = is_string($r->sections) ? json_decode($r->sections, true) : (array)$r->sections;
            } catch (\Throwable $e) {
                $this->warn("Row {$r->id}: invalid sections JSON, skipping");
                continue;
            }
            if (!$sections) continue;

            $schema = [];
            foreach ($sections as $code) {
                if (isset($TEMPLATES[$code])) {
                    $tpl = $TEMPLATES[$code];
                    // ensure unique keys if same section code repeats
                    $tpl['key'] = $tpl['key'].'_'.substr(uniqid(), -6);
                    $schema[] = $tpl;
                } else {
                    // unknown legacy section → create a blank shell so it still shows up
                    $schema[] = [
                        'key'   => $code.'_'.substr(uniqid(), -6),
                        'title' => ucwords(str_replace(['_'],[' '], $code)),
                        'fields'=> [],
                    ];
                }
            }

            DB::table('create_profile_settings')
                ->where('id', $r->id)
                ->update(['schema' => json_encode($schema, JSON_UNESCAPED_UNICODE)]);
        }

        $this->info('Backfill complete.');
        return self::SUCCESS;
    }
}
