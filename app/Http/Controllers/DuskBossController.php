<?php

namespace App\Http\Controllers;

use App\Models\DuskBoss;
use App\Models\DuskChapter;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DuskBossController extends Controller
{
    public function index()
    {
        $bosses = DuskBoss::with('chapter')->get();
        $chapters = DuskChapter::all();

        return Inertia::render('Admin/Bosses/Index', [
            'bosses' => $bosses,
            'chapters' => $chapters,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'dusk_chapter_id' => 'required|exists:dusk_chapters,id',
        ]);

        DuskBoss::create($request->only(['name', 'dusk_chapter_id', 'spawn_mode', 'spawn_qty']));

        return redirect()->route('bosses.index');
    }

    public function update(Request $request, DuskBoss $boss)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'dusk_chapter_id' => 'required|exists:dusk_chapters,id',
        ]);

        $boss->update($request->only(['name', 'dusk_chapter_id', 'spawn_mode', 'spawn_qty']));

        return redirect()->route('bosses.index');
    }

    public function destroy(DuskBoss $boss)
    {
        $boss->delete();
        return redirect()->route('bosses.index');
    }
}
