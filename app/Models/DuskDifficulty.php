<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DuskDifficulty extends Model
{
    protected $fillable = ['dusk_chapter_id', 'tier', 'name'];

    public function chapter()
    {
        return $this->belongsTo(DuskChapter::class, 'dusk_chapter_id');
    }
}
