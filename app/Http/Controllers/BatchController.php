<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Batch;
use App\Models\Course;
use App\Models\Subject;
use App\Models\Branch;
use App\Models\AcademicYear;
use App\Models\Student;
use Inertia\Inertia;
class BatchController extends Controller
{
    //
    public function index()
    {
        $batches = Batch::with(['academicYear', 'branch', 'course'])->withCount('students')->latest()->get()->map(fn (Batch $batch) => [
                'id' => $batch->id,
                'name' => $batch->name,
                'course_name' => $batch->course?->name ?? '—',
                'course_code' => $batch->course?->code ?? '',
                'branch_name' => $batch->branch?->name ?? 'Main',
                'academic_year' => $batch->academicYear?->name ?? 'Current',
                'students_count' => $batch->students_count,
                'max_capacity' => $batch->max_capacity,
                'status' => $batch->status,
            ]);
        $courses = Course::with('subjects')->withCount('batches')->latest()->get()->map(fn (Course $course) => [
                'id' => $course->id,
                'name' => $course->name,
                'code' => $course->code,
                'description' => $course->description,
                'batches_count' => $course->batches_count,
                'subjects' => $course->subjects->map(fn (Subject $sub) => [
                    'id' => $sub->id,
                    'name' => $sub->name,
                    'code' => $sub->code,
                ]),
            ]);;
        return Inertia::render('batches/index', [
            'batches' => $batches,
            'courses' => $courses,
            'branches' => Branch::where('institution_id', auth()->user()->institution_id)->get(['id', 'name']),
            'academicYears' => AcademicYear::orderByDesc('is_current')->get(['id', 'name', 'is_current']),
        ]);
    }

    public function store(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'course_id' => 'required|integer|exists:courses,id',
            'branch_id' => 'required|integer|exists:branches,id',
            'academic_year_id' => 'nullable|integer|exists:academic_years,id',
            'max_capacity' => 'required|integer|min:1',
            'status' => 'required|string|in:active,completed,archived',
        ]);

        $institutionId = auth()->user()->institution_id;
        $academicYearId = $validated['academic_year_id'] ?? AcademicYear::firstOrCreate(['institution_id' => $institutionId, 'is_current' => true], [
                'name' => now()->year . ' Academic Session',
                'start_date' => now()->startOfYear(),
                'end_date' => now()->endOfYear(),
            ])->id;

        $batch = Batch::create([
            'institution_id' => $institutionId,
            'name' => $validated['name'],
            'course_id' => $validated['course_id'],
            'branch_id' => $validated['branch_id'],
            'academic_year_id' => $academicYearId,
            'max_capacity' => $validated['max_capacity'],
            'status' => $validated['status'],
        ]);

        return redirect()->route('batches.index')->with('success', 'Batch created successfully.');
    }

    public function storeCourse(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:courses,code',
            'description' => 'nullable|string',
        ]);

        $institutionId = $request->user()->institution_id;

        $course = Course::create([
            'institution_id' => $institutionId,
            'name' => $validated['name'],
            'code' => $validated['code'],
            'description' => $validated['description'] ?? null,
        ]);

        return redirect()->route('batches.index')->with('success', 'Course created successfully.');
    }

    public function storeSubject(Request $request){
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:50|unique:subjects,code',
            'course_id' => 'nullable|integer|exists:courses,id',
        ]);

        $institutionId = $request->user()->institution_id;

        $subject = Subject::create([
            'institution_id' => $institutionId,
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'course_id' => $validated['course_id'] ?? null,
        ]);

        return redirect()->route('batches.index')->with('success', 'Subject created successfully.');
    }

    public function destroy(Batch $batch)
    {
        $batch->delete();
        return redirect()->route('batches.index')->with('success', 'Batch deleted successfully.');
    }
}
