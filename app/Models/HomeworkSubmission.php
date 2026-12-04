<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['homework_id', 'student_id', 'institution_id', 'submitted_at', 'file_path', 'submission_text', 'points_awarded', 'feedback', 'status'])]
class HomeworkSubmission extends Model
{
    //
    protected $casts = [
        'submitted_at' => 'datetime',
        'points_awarded' => 'decimal:2'
    ];

    public function homework()
    {
        return $this->belongsTo(Homework::class);
    }

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
}
