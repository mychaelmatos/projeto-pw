<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserDuskGoal extends Model
{
    protected $fillable = ['user_id', 'dusk_equipment_id', 'status'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function equipment()
    {
        return $this->belongsTo(DuskEquipment::class, 'dusk_equipment_id');
    }
}
