<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskChapter extends Model
{
    protected $fillable = ['name'];

    public function difficulties()
    {
        return $this->hasMany(DuskDifficulty::class);
    }

    public function bosses()
    {
        return $this->hasMany(DuskBoss::class);
    }
}
