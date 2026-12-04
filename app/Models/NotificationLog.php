<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['institution_id', 'user_id','channel','status','type','payload','sent_at'])]
class NotificationLog extends Model
{
    //
    protected $casts = [
        'sent_at' => 'datetime',
        'payload' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
