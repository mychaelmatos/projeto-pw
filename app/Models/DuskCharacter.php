<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskCharacter extends Model
{
    protected $table = 'dusk_characters';
    protected $fillable = ['user_id', 'name', 'class'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function equipments()
    {
        return $this->belongsToMany(DuskEquipment::class, 'dusk_character_equipments', 'dusk_character_id', 'dusk_equipment_id')
                    ->withTimestamps();
    }
}
