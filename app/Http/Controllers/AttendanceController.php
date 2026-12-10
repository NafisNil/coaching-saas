<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Batch;
use App\Models\Attendance;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\NotificationLog;
use App\Services\ParentAlertService;
use App\Services\StudentRiskService;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
class AttendanceController extends Controller
{
    //
    public function index(Request $request)
    {
        //
        $batches = Batch::with('course')->where('status', 'active')->orderBy('id', 'desc')->get();
        $selectedBatchId = $request->integer('batch_id') ?: ($batches->first()->id ?? null);
        $selectedDate=$request->string('date')->trim()->toString() ?: now()->toDateString();
        $selectedBatch = $selectedBatchId ? Batch::with(['students' => fn ($q) => $q->wherePivot('status', 'active')->with(['user', 'parents.user'])])
                ->find($selectedBatchId)
            : null;
        $existingRecords = $selectedBatch ? Attendance::where('batch_id', $selectedBatch->id)
                ->whereDate('date', $selectedDate)
                ->get()
                ->keyBy('student_id')
            : collect();
        $dayOfWeek = strtotime($selectedDate) !== false ? date('l', strtotime($selectedDate)) : 
        null;
        $schedules = $selectedBatch ? Schedule::with(['subject', 'teacher.user'])
                ->where('batch_id', $selectedBatch->id)
                ->where('day_of_week', $dayOfWeek)
                ->orderBy('start_time')
                ->get()
                ->map(fn (Schedule $s) => [
                    'id' => $s->id,
                    'label' => $s->subject->name . ' (' . date('h:i A', strtotime($s->start_time)) . ')',
                ])
            : collect();
        $roster = $selectedBatch
            ? $selectedBatch->students->map(function (Student $student) use ($existingRecords) {
                $record = $existingRecords->get($student->id);
                $primaryParent = $student->parents->first();

                return [
                    'student_id' => $student->id,
                    'student_code' => $student->student_code,
                    'name' => trim($student->user->first_name . ' ' . $student->user->last_name),
                    'parent_name' => $primaryParent
                        ? trim($primaryParent->user->first_name . ' ' . $primaryParent->user->last_name)
                        : null,
                    'parent_phone' => $primaryParent?->user?->phone,
                    'risk_level' => $student->risk_level,
                    'status' => $record?->status ?? 'present',
                    'remarks' => $record?->remarks ?? '',
                    'is_saved' => $record !== null,
                ];
            })->values()
            : collect();
        
        $recentAlerts = NotificationLog::with('user')
            ->where('type', 'absent_alert')
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (NotificationLog $log) => [
                'id' => $log->id,
                'guardian_name' => $log->user
                    ? trim($log->user->first_name . ' ' . $log->user->last_name)
                    : 'Guardian',
                'guardian_phone' => $log->user?->phone ?? '—',
                'channel' => strtoupper($log->channel),
                'message' => $log->payload['message'] ?? '',
                'status' => $log->status,
                'created_at' => $log->created_at->diffForHumans(),
            ]);

        return Inertia::render('attendance/index', [
            'batches' => $batches->map(fn (Batch $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'course_name' => $b->course?->name ?? '',
            ]),
            'selectedBatchId' => $selectedBatchId,
            'selectedDate' => $selectedDate,
            'hasExistingSubmission' => $existingRecords->isNotEmpty(),
            'schedules' => $schedules,
            'roster' => $roster,
            'recentAlerts' => $recentAlerts,
        ]);
    }

    public function store(Request $request, StudentRiskService $riskService, ParentAlertService $alertService)
    {
        $validated = $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'date' => 'required|date',
            'schedule_id' => 'nullable|exists:schedules,id',
            'records' => 'required|array',
            'records.*.student_id' => 'required|exists:students,id',
            'records.*.status' => 'required|in:present,absent,late',
            'records.*.remarks' => 'nullable|string',
        ]);
        $authUser = $request->user();
        $batch = Batch::findOrFail($validated['batch_id']);
        $formattedDate = date('d M, Y', strtotime($validated['date']));
        $alertsQueued = 0;
        DB::transaction(function () use (
            $validated,
            $authUser,
            $batch,
            $formattedDate,
            $riskService,
            $alertService,
            &$alertsQueued
        ) {
            foreach ($validated['records'] as $entry) {
                $existing = Attendance::where('batch_id', $batch->id)
                    ->where('student_id', $entry['student_id'])
                    ->whereDate('date', $validated['date'])
                    ->first();

                $newlyMarkedAbsent = $entry['status'] === 'absent'
                    && (! $existing || $existing->status !== 'absent');

                Attendance::updateOrCreate(
                    [
                        'batch_id' => $batch->id,
                        'student_id' => $entry['student_id'],
                        'date' => $validated['date'],
                    ],
                    [
                        'institution_id' => $authUser->institution_id,
                        'schedule_id' => $validated['schedule_id'] ?? null,
                        'status' => $entry['status'],
                        'marked_by' => $authUser->id,
                        'method' => 'manual',
                        'remarks' => $entry['remarks'] ?? null,
                    ]
                );

                $student = Student::with('user')->find($entry['student_id']);
                if (! $student) {
                    continue;
                }

                // Recalculate attendance-based risk level & log changes
                $riskService->evaluateStudentRisk($student);

                // Queue guardian notification only when newly marked absent
                if ($newlyMarkedAbsent) {
                    $studentName = trim($student->user->first_name . ' ' . $student->user->last_name);
                    $institutionName = $authUser->institution?->name ?? 'Coaching Centre';

                    $alert = $alertService->notifyPrimaryGuardian(
                        $student,
                        'absent_alert',
                        "{$institutionName}: {$studentName} ({$student->student_code}) was marked ABSENT for {$batch->name} on {$formattedDate}.",
                        'sms'
                    );

                    if ($alert) {
                        $alertsQueued++;
                    }
                }
            }
        });

        $savedCount = count($validated['records']);
        $message = "{$savedCount} attendance record(s) saved successfully.";
        if ($alertsQueued > 0) {
            $message .= " {$alertsQueued} alert(s) queued for guardians.";
        }
        return redirect()
            ->route('attendance.index', [
                'batch_id' => $batch->id,
                'date' => $validated['date'],
            ])
            ->with('success', $message);
    }
}
