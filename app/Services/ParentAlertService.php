<?php
namespace App\Services;

use App\Models\NotificationLog;
use App\Models\Student;

class ParentAlertService
{
    public function notifyPrimaryGuardian(
        Student $student,
        string $type,
        string $message,
        string $channel = 'sms'
    ): ?NotificationLog {
        $primaryParent = $student->parents()
            ->wherePivot('is_primary_contact', true)
            ->with('user')
            ->first() ?? $student->parents()->with('user')->first();

        if (! $primaryParent || ! $primaryParent->user) {
            return null;
        }

        return NotificationLog::create([
            'institution_id' => $student->institution_id,
            'user_id' => $primaryParent->user->id,
            'channel' => $channel,
            'type' => $type,
            'payload' => [
                'student_id' => $student->id,
                'student_code' => $student->student_code,
                'message' => $message,
            ],
            'status' => 'queued',
        ]);
    }
}