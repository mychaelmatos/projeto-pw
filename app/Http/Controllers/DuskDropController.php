<?php

namespace App\Http\Controllers;

use App\Models\DuskBoss;
use App\Models\DuskChapter;
use App\Models\DuskDifficulty;
use App\Models\DuskDrop;
use App\Models\DuskMaterial;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DuskDropController extends Controller
{
    public function index()
    {
        $drops = DuskDrop::with(['boss.chapter', 'difficulty', 'material'])->get();
        $bosses = DuskBoss::with('chapter')->get();
        $difficulties = DuskDifficulty::with('chapter')->get();
        $materials = DuskMaterial::all();

        return Inertia::render('Admin/Drops/Index', [
            'drops' => $drops,
            'bosses' => $bosses,
            'difficulties' => $difficulties,
            'materials' => $materials,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'dusk_boss_id' => 'required|exists:dusk_bosses,id',
            'dusk_difficulty_id' => 'required|exists:dusk_difficulties,id',
            'dusk_material_id' => 'required|exists:dusk_materials,id',
        ]);

        DuskDrop::create($request->only(['dusk_boss_id', 'dusk_difficulty_id', 'dusk_material_id']));

        return redirect()->route('drops.index');
    }

    public function destroy(DuskDrop $drop)
    {
        $drop->delete();
        return redirect()->route('drops.index');
    }
}
