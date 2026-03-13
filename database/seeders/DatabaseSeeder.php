<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@admin.com',
            'password' => bcrypt('password'),
        ]);

        // Creating Chapter
        $chapter2 = \App\Models\DuskChapter::create(['name' => 'Capítulo 2: Sinfonia do Destino']);

        // Creating Difficulties
        $diff1 = \App\Models\DuskDifficulty::create(['dusk_chapter_id' => $chapter2->id, 'tier' => 1, 'name' => 'Valorosos (74-79)']);
        $diff2 = \App\Models\DuskDifficulty::create(['dusk_chapter_id' => $chapter2->id, 'tier' => 2, 'name' => 'Heróicos (82-87)']);
        $diff3 = \App\Models\DuskDifficulty::create(['dusk_chapter_id' => $chapter2->id, 'tier' => 3, 'name' => 'Iluminados (90-95)']);

        // Creating Boss
        $leao = \App\Models\DuskBoss::create([
            'dusk_chapter_id' => $chapter2->id,
            'name' => 'Leão Insano Zhen Zhun',
            'spawn_mode' => 'Solo / Grupo',
            'spawn_qty' => 'Médio / Alta',
        ]);

        // Creating Materials (Drops)
        $carapaca = \App\Models\DuskMaterial::create(['name' => 'Carapaça do Leão Insano', 'level' => 70, 'color' => 'green']);
        $garras = \App\Models\DuskMaterial::create(['name' => 'Garras do Leão Insano', 'level' => 80, 'color' => 'green']);
        $lamina = \App\Models\DuskMaterial::create(['name' => 'Lâmina Afiada do Leão Insano', 'level' => 90, 'color' => 'green']);

        // Attaching Boss Drops to respective Difficulties (The Pivot table)
        $leao->drops()->attach($carapaca->id, ['dusk_difficulty_id' => $diff1->id]);
        $leao->drops()->attach($garras->id, ['dusk_difficulty_id' => $diff2->id]);
        $leao->drops()->attach($lamina->id, ['dusk_difficulty_id' => $diff3->id]);

        // Creating an Equipment (Weapon) that requires these materials
        $espadaGrande = \App\Models\DuskEquipment::create([
            'name' => 'Espada Larga do Destino',
            'type' => 'Arma',
            'level' => 80
        ]);

        // Attaching Recipe (Equipment Materials Pivot)
        $espadaGrande->materials()->attach($carapaca->id, ['quantity' => 5]);
        $espadaGrande->materials()->attach($garras->id, ['quantity' => 2]);

        // Mocking the User wanting this item (Goal) and having some items (Inventory)
        \App\Models\UserDuskGoal::create([
            'user_id' => $user->id,
            'dusk_equipment_id' => $espadaGrande->id,
        ]);

        \App\Models\UserDuskInventory::create([
            'user_id' => $user->id,
            'dusk_material_id' => $carapaca->id,
            'quantity_owned' => 2 // Tem 2 carapaças, a receita pede 5. Vai faltar 3.
        ]);
    }
}
