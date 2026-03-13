<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dusk_characters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->enum('class', ['WF', 'WB', 'EP', 'EA', 'MG', 'WR']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dusk_characters');
    }
};
