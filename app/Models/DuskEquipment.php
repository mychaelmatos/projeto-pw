<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskEquipment extends Model
{
    protected $table = 'dusk_equipments';
    protected $fillable = ['name', 'type', 'level', 'icon'];

    public function materials()
    {
        return $this->belongsToMany(DuskMaterial::class, 'dusk_equipment_materials', 'dusk_equipment_id', 'dusk_material_id')
                    ->withPivot('quantity')
                    ->withTimestamps();
    }
}
