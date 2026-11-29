<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['institution_id', 'course_id', 'batch_id', 'amount', 'name', 'currency', 'due_frequency'])]
class FeeStructure extends Model
{
    //
    protected $casts = [
        'amount' => 'decimal:2',
    ];
    
    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function batch()
    {
        return $this->belongsTo(Batch::class);
    }
}
