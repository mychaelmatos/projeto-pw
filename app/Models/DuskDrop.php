<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskDrop extends Model
{
    protected $fillable = ['dusk_boss_id', 'dusk_difficulty_id', 'dusk_material_id'];

    public function boss()
    {
        return $this->belongsTo(DuskBoss::class, 'dusk_boss_id');
    }

    public function difficulty()
    {
        return $this->belongsTo(DuskDifficulty::class, 'dusk_difficulty_id');
    }

    public function material()
    {
        return $this->belongsTo(DuskMaterial::class, 'dusk_material_id');
    }
}
