<?php

namespace App\Http\Controllers;

use App\Models\DuskMaterial;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DuskMaterialController extends Controller
{
    public function index()
    {
        $materials = DuskMaterial::all();

        return Inertia::render('Admin/Materials/Index', [
            'materials' => $materials,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        DuskMaterial::create($request->only(['name', 'level', 'color']));

        return redirect()->route('materials.index');
    }

    public function update(Request $request, DuskMaterial $material)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $material->update($request->only(['name', 'level', 'color']));

        return redirect()->route('materials.index');
    }

    public function destroy(DuskMaterial $material)
    {
        $material->delete();
        return redirect()->route('materials.index');
    }
}
