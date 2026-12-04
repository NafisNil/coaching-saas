<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['institution_id', 'branch_id', 'interested_course_id','name','email','phone','source','status','notes', 'assigned_to','status'])]
class Lead extends Model
{
    //
    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }
    
    public function assignee()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
    
    public function interestedCourse()
    {
        return $this->belongsTo(Course::class, 'interested_course_id');
    }
}
