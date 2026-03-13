<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DuskChapterController;
use App\Http\Controllers\DuskBossController;
use App\Http\Controllers\DuskMaterialController;
use App\Http\Controllers\DuskEquipmentController;
use App\Http\Controllers\DuskDropController;
use App\Http\Controllers\DuskOverviewController;
use App\Http\Controllers\UserOverviewController;
use App\Http\Controllers\UserMyPtController;
use App\Http\Controllers\PartyController;
use App\Models\DuskChapter;
use App\Models\DuskBoss;
use App\Models\DuskMaterial;
use App\Models\DuskEquipment;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/dashboard', function () {
    $user = auth()->user();
    if (!$user->is_admin) {
        return redirect()->route('user.overview');
    }
    return Inertia::render('Dashboard', [
        'counts' => [
            'chapters' => DuskChapter::count(),
            'bosses' => DuskBoss::count(),
            'materials' => DuskMaterial::count(),
            'equipments' => DuskEquipment::count(),
        ],
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // User routes (all authenticated users)
    Route::get('tabela-dusk', [UserOverviewController::class, 'index'])->name('user.overview');
    
    // Party Routes
    Route::post('parties', [PartyController::class, 'store'])->name('parties.store');
    Route::post('parties/join', [PartyController::class, 'join'])->name('parties.join');
    Route::post('parties/leave', [PartyController::class, 'leave'])->name('parties.leave');
    Route::post('parties/material', [PartyController::class, 'updateMaterial'])->name('parties.update_material');

    Route::get('minha-pt', [UserMyPtController::class, 'index'])->name('user.my_pt.index');
    Route::post('minha-pt/characters', [UserMyPtController::class, 'storeCharacter'])->name('user.my_pt.store_character');
    Route::delete('minha-pt/characters/{character}', [UserMyPtController::class, 'destroyCharacter'])->name('user.my_pt.destroy_character');
    Route::put('minha-pt/characters/{character}/equipments', [UserMyPtController::class, 'syncEquipments'])->name('user.my_pt.sync_equipments');

    // Admin-only routes
    Route::middleware('admin')->group(function () {
        Route::resource('chapters', DuskChapterController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('bosses', DuskBossController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('materials', DuskMaterialController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('equipments', DuskEquipmentController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::resource('drops', DuskDropController::class)->only(['index', 'store', 'destroy']);
        Route::get('overview', [DuskOverviewController::class, 'index'])->name('overview.index');
    });
});

require __DIR__.'/auth.php';
