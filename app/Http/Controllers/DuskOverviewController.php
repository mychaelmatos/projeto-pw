<?php

namespace App\Http\Controllers;

use App\Models\DuskChapter;
use App\Models\DuskEquipment;
use Inertia\Inertia;

class DuskOverviewController extends Controller
{
    public function index()
    {
        $chapters = DuskChapter::with([
            'difficulties' => function ($q) {
                $q->orderBy('tier');
            },
            'bosses' => function ($q) {
                $q->with(['dropEntries' => function ($q2) {
                    $q2->with(['difficulty', 'material']);
                }]);
            },
        ])->orderBy('name')->get();

        $equipments = DuskEquipment::with(['materials'])->orderBy('name')->get();

        return Inertia::render('Admin/Overview/Index', [
            'chapters' => $chapters,
            'equipments' => $equipments,
        ]);
    }
}
