<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable(['institution_id', 'branch_id', 'application_number','student_name','student_email','student_phone','guardian_name','guardian_phone', 'desired_course_id', 'desired_batch_id'])]
class AdmissionApplication extends Model
{
    //
    protected $casts = [
        'documents' => 'array',
    ];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function course()
    {
        return $this->belongsTo(Course::class, 'desired_course_id');
    }

    public function batch()
    {
        return $this->belongsTo(Batch::class, 'desired_batch_id');
    }
}
