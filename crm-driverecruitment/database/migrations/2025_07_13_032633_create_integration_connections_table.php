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
        Schema::create('integration_connections', function (Blueprint $table) {
  
           $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('integration_hub_id')->constrained()->onDelete('cascade');
            $table->json('credentials');

            // Composite primary key must be defined after columns
            $table->primary(['user_id', 'integration_hub_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('integration_connections');
    }
};
