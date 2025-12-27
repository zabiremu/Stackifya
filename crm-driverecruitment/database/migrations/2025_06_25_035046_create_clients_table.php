<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
       Schema::create('clients', function (Blueprint $table) {
            $table->id();
            
            // Company Information
            $table->string('company_name')->unique();
            $table->boolean('include_in_roster')->default(true);
            $table->string('industry')->nullable();
            $table->string('status')->nullable();
            $table->string('website')->nullable();
            
            // Classification
            $table->string('roles')->nullable();
            $table->string('class')->nullable();
            $table->boolean('active_rolls')->default(false)->nullable(); 
            
            // Contact Tracking
            $table->date('last_contacted')->nullable();
            $table->date('next_contact_date')->nullable();
            $table->text('notes')->nullable();
            
            // Primary Contact
            $table->string('primary_contact_area')->nullable();
            $table->string('primary_contact_name')->nullable(); 
            $table->string('primary_contact_title')->nullable(); 
            $table->string('primary_contact_phone')->nullable();
            $table->string('primary_contact_email')->nullable();
            $table->text('primary_contact_address')->nullable();
            
            // Secondary Contact
            $table->string('secondary_contact_area')->nullable();
            $table->string('secondary_contact_name')->nullable();
            $table->string('secondary_contact_title')->nullable();
            $table->string('secondary_contact_phone')->nullable();
            $table->string('secondary_contact_email')->nullable();
            $table->text('secondary_contact_address')->nullable();
            
            // Metadata
            $table->string('item_type')->nullable();
            $table->string('path')->nullable(); 
            
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
