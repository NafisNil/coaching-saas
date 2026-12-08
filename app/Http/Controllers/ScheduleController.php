<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Schedule;
use App\Models\Batch;
use App\Models\Subject;
use App\Models\Teacher;
use Inertia\Inertia;

class ScheduleController extends Controller
{
    //
    public function index(Request $request)
    {
        $batchId = $request->integer('batch_id');
        $teacherId = $request->integer('teacher_id');
        $schedules = Schedule::with(['batch.course', 'subject', 'teacher.user', 'branch'])
            ->when($batchId, fn ($q) => $q->where('batch_id', $batchId))
            ->when($teacherId, fn ($q) => $q->where('teacher_id', $teacherId))
            ->orderBy('start_time')
            ->get()
            ->map(fn (Schedule $s) => [
                'id' => $s->id,
                'day_of_week' => $s->day_of_week,
                'start_time' => date('h:i A', strtotime($s->start_time)),
                'end_time' => date('h:i A', strtotime($s->end_time)),
                'batch_id' => $s->batch_id,
                'batch_name' => $s->batch?->name ?? '—',
                'course_name' => $s->batch?->course?->name ?? '',
                'subject_name' => $s->subject?->name ?? '—',
                'teacher_name' => $s->teacher?->user
                    ? trim($s->teacher->user->first_name . ' ' . $s->teacher->user->last_name)
                    : 'Unassigned',
                'room_number' => $s->room_number ?: 'TBA',
                'branch_name' => $s->branch?->name ?? 'Main',
            ]);


         return Inertia::render('schedules/index', [
            'schedules' => $schedules,
            'batches' => Batch::where('status', 'active')->get(['id', 'name', 'course_id', 'branch_id']),
            'subjects' => Subject::with('course')->get(['id', 'name', 'course_id']),
            'teachers' => Teacher::with('user')->get()->map(fn (Teacher $t) => [
                'id' => $t->id,
                'name' => trim($t->user->first_name . ' ' . $t->user->last_name),
                'designation' => $t->designation,
            ]),
            'filters' => [
                'batch_id' => $batchId ?: '',
                'teacher_id' => $teacherId ?: '',
            ],
        ]);
    }

    public function store(Request $request){
        $validated =$request->validate([
            'day_of_week' => 'required|string|in:monday,tuesday,wednesday,thursday,friday,saturday,sunday',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'batch_id' => 'required|integer|exists:batches,id',
            'subject_id' => 'required|integer|exists:subjects,id',
            'teacher_id' => 'nullable|integer|exists:teachers,id',
            'room_number' => 'nullable|string|max:50',
        ]);
        $batch = Batch::findOrFail($validated['batch_id']);
        $teacherConflict = Schedule::where('teacher_id', $validated['teacher_id'])
            ->where('day_of_week', $validated['day_of_week'])
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->exists();

        if ($teacherConflict) {
            return redirect()->back()->withErrors(['teacher_id' => 'The selected teacher has a scheduling conflict.']);
        }

        if(!empty($validated['room_number'])){
            $roomConflict = Schedule::where('room_number', $validated['room_number'])
                ->where('day_of_week', $validated['day_of_week'])
                ->where('start_time', '<', $validated['end_time'])
                ->where('end_time', '>', $validated['start_time'])
                ->exists();

            if ($roomConflict) {
                return redirect()->back()->withErrors(['room_number' => 'The selected room has a scheduling conflict.']);
            }
        }

        Schedule::create([
            'institution_id' => $request->user()->institution_id,
            'day_of_week' => $validated['day_of_week'],
            'start_time' => $validated['start_time'],
            'end_time' => $validated['end_time'],
            'branch_id' => $batch->branch_id,
            'batch_id' => $batch->id,
            'subject_id' => $validated['subject_id'],
            'teacher_id' => $validated['teacher_id'] ?? null,
            'room_number' => $validated['room_number'] ?? null,
        ]);

        return redirect()->route('schedules.index')->with('success', 'Schedule created successfully.');
    }

    public function destroy(Schedule $schedule){
        $schedule->delete();
        return redirect()->route('schedules.index')->with('success', 'Schedule deleted successfully.');
    }
}
