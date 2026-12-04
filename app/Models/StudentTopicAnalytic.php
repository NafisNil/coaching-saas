<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['student_id', 'topic_id', 'institution_id', 'last_assessed_at', 'total_questions_attempted', 'correct_count', 'mastery_percentage'])]
class StudentTopicAnalytic extends Model
{
    //
    protected $casts = [
        'last_assessed_at' => 'datetime',
        'total_questions_attempted' => 'integer',
        'correct_count' => 'integer',
        'mastery_percentage' => 'decimal:2',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function topic()
    {
        return $this->belongsTo(Topic::class);
    }
}
