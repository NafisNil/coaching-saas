<?php

namespace App\Models;

use App\Concerns\Traits\BelongsToInstitution;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['institution_id', 'user_id', 'student_code', 'branch_id', 'dob', 'gender', 'address', 'risk_level', 'risk_updated_at'])]
class Student extends Model
{
    use BelongsToInstitution;

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function parents()
    {
        return $this->belongsToMany(ParentModel::class, 'parent_student', 'student_id', 'parent_id')
            ->withPivot('relationship_type', 'is_primary_contact');
    }

    public function batches()
    {
        return $this->belongsToMany(Batch::class, 'batch_student')
            ->withPivot('status', 'joined_at');
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    public function examResults()
    {
        return $this->hasMany(ExamResult::class);
    }

    public function invoices()
    {
        return $this->hasMany(StudentInvoice::class, 'student_id');
    }

    public function riskLogs()
    {
        return $this->hasMany(StudentRiskLog::class);
    }

    public function latestRiskLog()
    {
        return $this->hasOne(StudentRiskLog::class)->latestOfMany('calculated_at');
    }
}