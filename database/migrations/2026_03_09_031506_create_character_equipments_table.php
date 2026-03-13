<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dusk_character_equipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dusk_character_id')->constrained('dusk_characters')->cascadeOnDelete();
            $table->foreignId('dusk_equipment_id')->constrained('dusk_equipments')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dusk_character_equipments');
    }
};
