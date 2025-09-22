<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Todo extends Model
{
    use HasFactory;

    protected $fillable = ['user_id','title','done','priority','due_date'];

    protected $casts = [
        'done'     => 'bool',
        'due_date' => 'datetime',
    ];
}
