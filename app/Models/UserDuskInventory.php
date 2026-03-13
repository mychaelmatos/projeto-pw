<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserDuskInventory extends Model
{
    protected $fillable = ['user_id', 'dusk_material_id', 'quantity_owned'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function material()
    {
        return $this->belongsTo(DuskMaterial::class, 'dusk_material_id');
    }
}
