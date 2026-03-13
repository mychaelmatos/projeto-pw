<?php

namespace App\Http\Controllers;

use App\Models\DuskEquipment;
use App\Models\DuskMaterial;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DuskEquipmentController extends Controller
{
    public function index()
    {
        $equipments = DuskEquipment::with('materials')->get();
        $materials = DuskMaterial::all();

        return Inertia::render('Admin/Equipments/Index', [
            'equipments' => $equipments,
            'allMaterials' => $materials,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $equipment = DuskEquipment::create($request->only(['name', 'type', 'level']));

        // Attach recipe materials
        if ($request->has('recipe')) {
            foreach ($request->recipe as $item) {
                $equipment->materials()->attach($item['dusk_material_id'], [
                    'quantity' => $item['quantity'],
                ]);
            }
        }

        return redirect()->route('equipments.index');
    }

    public function update(Request $request, DuskEquipment $equipment)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $equipment->update($request->only(['name', 'type', 'level']));

        // Sync recipe materials
        if ($request->has('recipe')) {
            $syncData = [];
            foreach ($request->recipe as $item) {
                $syncData[$item['dusk_material_id']] = ['quantity' => $item['quantity']];
            }
            $equipment->materials()->sync($syncData);
        }

        return redirect()->route('equipments.index');
    }

    public function destroy(DuskEquipment $equipment)
    {
        $equipment->delete();
        return redirect()->route('equipments.index');
    }
}
