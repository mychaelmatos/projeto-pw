<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskMaterial extends Model
{
    protected $fillable = ['name', 'level', 'icon', 'color'];

    public function droppedBy()
    {
        return $this->belongsToMany(DuskBoss::class, 'dusk_drops', 'dusk_material_id', 'dusk_boss_id')
                    ->withPivot('dusk_difficulty_id')
                    ->withTimestamps();
    }

    public function usedInEquipments()
    {
        return $this->belongsToMany(DuskEquipment::class, 'dusk_equipment_materials', 'dusk_material_id', 'dusk_equipment_id')
                    ->withPivot('quantity')
                    ->withTimestamps();
    }
}
