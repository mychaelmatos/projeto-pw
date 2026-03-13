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
        Schema::create('dusk_equipment_materials', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dusk_equipment_id')->constrained('dusk_equipments')->onDelete('cascade');
            $table->foreignId('dusk_material_id')->constrained()->onDelete('cascade');
            $table->integer('quantity');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dusk_equipment_materials');
    }
};
