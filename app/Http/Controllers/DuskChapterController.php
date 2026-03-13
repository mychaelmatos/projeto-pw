<?php

namespace App\Http\Controllers;

use App\Models\DuskChapter;
use App\Models\DuskDifficulty;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DuskChapterController extends Controller
{
    public function index()
    {
        $chapters = DuskChapter::with('difficulties')->withCount(['difficulties', 'bosses'])->get();

        return Inertia::render('Admin/Chapters/Index', [
            'chapters' => $chapters,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate(['name' => 'required|string|max:255']);

        $chapter = DuskChapter::create(['name' => $request->name]);

        // Create 3 default difficulties
        if ($request->has('difficulties')) {
            foreach ($request->difficulties as $diff) {
                DuskDifficulty::create([
                    'dusk_chapter_id' => $chapter->id,
                    'tier' => $diff['tier'],
                    'name' => $diff['name'],
                ]);
            }
        }

        return redirect()->route('chapters.index');
    }

    public function update(Request $request, DuskChapter $chapter)
    {
        $request->validate(['name' => 'required|string|max:255']);
        $chapter->update(['name' => $request->name]);

        if ($request->has('difficulties')) {
            // Remove old and re-create
            $chapter->difficulties()->delete();
            foreach ($request->difficulties as $diff) {
                DuskDifficulty::create([
                    'dusk_chapter_id' => $chapter->id,
                    'tier' => $diff['tier'],
                    'name' => $diff['name'],
                ]);
            }
        }

        return redirect()->route('chapters.index');
    }

    public function destroy(DuskChapter $chapter)
    {
        $chapter->delete();
        return redirect()->route('chapters.index');
    }
}
