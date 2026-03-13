<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskBoss extends Model
{
    protected $fillable = ['dusk_chapter_id', 'name', 'spawn_mode', 'spawn_qty'];

    public function chapter()
    {
        return $this->belongsTo(DuskChapter::class, 'dusk_chapter_id');
    }

    public function drops()
    {
        return $this->belongsToMany(DuskMaterial::class, 'dusk_drops', 'dusk_boss_id', 'dusk_material_id')
                    ->withPivot('dusk_difficulty_id')
                    ->withTimestamps();
    }

    public function dropEntries()
    {
        return $this->hasMany(DuskDrop::class, 'dusk_boss_id');
    }
}
