<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['institution_id', 'batch_id', 'teacher_id','subject_id', 'title', 'description', 'due_date','attachment_path', 'total_points'])]
class Homework extends Model
{
    //
    protected $casts = [
        'due_date' => 'datetime',
        'total_points' => 'decimal:2'
    ];

    public function batch()
    {
        return $this->belongsTo(Batch::class);
    }

    public function teacher()
    {
        return $this->belongsTo(Teacher::class);
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    public function submissions()
    {
        return $this->hasMany(HomeworkSubmission::class, 'homework_id');
    }
}
