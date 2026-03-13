<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Party extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'invite_code'];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function duskMaterials()
    {
        return $this->belongsToMany(DuskMaterial::class, 'dusk_material_party')
                    ->withPivot('have_quantity')
                    ->withTimestamps();
    }
}
