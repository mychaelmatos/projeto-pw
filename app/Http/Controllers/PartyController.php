<?php

namespace App\Http\Controllers;

use App\Models\Party;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PartyController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $party = Party::create([
            'name' => $request->name,
            'invite_code' => strtoupper(Str::random(6)),
        ]);

        $request->user()->update(['party_id' => $party->id]);

        return back()->with('success', 'Party criada com sucesso!');
    }

    public function join(Request $request)
    {
        $request->validate([
            'invite_code' => 'required|string',
        ]);

        $party = Party::where('invite_code', strtoupper($request->invite_code))->first();

        if (!$party) {
            return back()->withErrors(['invite_code' => 'Código de convite inválido ou não encontrado.']);
        }

        $request->user()->update(['party_id' => $party->id]);

        return back()->with('success', 'Você entrou na party com sucesso!');
    }

    public function leave(Request $request)
    {
        $request->user()->update(['party_id' => null]);

        return back()->with('success', 'Você saiu da party.');
    }

    public function updateMaterial(Request $request)
    {
        $request->validate([
            'material_id' => 'required|exists:dusk_materials,id',
            'quantity' => 'required|integer|min:0',
        ]);

        $party = $request->user()->party;
        if (!$party) {
            abort(403);
        }

        $party->duskMaterials()->syncWithoutDetaching([
            $request->material_id => ['have_quantity' => $request->quantity]
        ]);

        return back();
    }
}
