<?php

namespace App\Http\Controllers;

use App\Models\DuskCharacter;
use App\Models\DuskEquipment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserMyPtController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        
        if (!$user->party_id) {
            return Inertia::render('User/MyPt/Lobby');
        }

        $party = \App\Models\Party::with(['users', 'duskMaterials'])->find($user->party_id);
        $partyUserIds = $party->users->pluck('id')->toArray();

        // Fetch characters for ALL users in the party
        $characters = DuskCharacter::with(['equipments.materials'])->whereIn('user_id', $partyUserIds)->get();
        
        $allEquipments = DuskEquipment::with(['materials'])->orderBy('name')->get();

        // Fetch drops to show the player WHERE to farm the materials
        $chapters = \App\Models\DuskChapter::with([
            'bosses' => function ($q) {
                $q->with(['dropEntries' => function ($q2) {
                    $q2->with(['difficulty', 'material']);
                }]);
            },
        ])->orderBy('name')->get();

        return Inertia::render('User/MyPt/Index', [
            'party' => $party,
            'partyUsers' => $party->users,
            'characters' => $characters,
            'allEquipments' => $allEquipments,
            'chapters' => $chapters,
        ]);
    }

    public function storeCharacter(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'class' => 'required|in:WF,WB,EP,EA,MG,WR',
        ]);

        DuskCharacter::create([
            'user_id' => auth()->id(),
            'name' => $request->name,
            'class' => $request->class,
        ]);

        return redirect()->back();
    }

    public function destroyCharacter(DuskCharacter $character)
    {
        if ($character->user_id !== auth()->id()) {
            abort(403);
        }
        
        $character->delete();
        
        return redirect()->back();
    }

    public function syncEquipments(Request $request, DuskCharacter $character)
    {
        if ($character->user_id !== auth()->id()) {
            abort(403);
        }

        $request->validate([
            'equipment_ids' => 'array',
            'equipment_ids.*' => 'exists:dusk_equipments,id',
        ]);

        $character->equipments()->sync($request->equipment_ids);

        return redirect()->back();
    }
}
