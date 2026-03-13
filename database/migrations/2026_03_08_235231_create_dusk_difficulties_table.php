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
        Schema::create('dusk_difficulties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dusk_chapter_id')->constrained()->onDelete('cascade');
            $table->integer('tier');
            $table->string('name');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dusk_difficulties');
    }
};
