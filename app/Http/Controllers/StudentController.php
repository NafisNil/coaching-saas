<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class StudentController extends Controller
{
    //
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $risk = $request->string('risk')->trim()->toString();
        $batchId = $request->integer('batch_id');

        $students = Student::with(['user', 'branch', 'batches.course', 'parents.user'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('student_code', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($uq) use ($search) {
                            $uq->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        });
                });
            })
            ->when($risk && $risk !== 'all', fn ($q) => $q->where('risk_level', $risk))
            ->when($batchId, function ($q) use ($batchId) {
                $q->whereHas('batches', fn ($bq) => $bq->where('batches.id', $batchId));
            })
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(function (Student $student) {
                $primaryParent = $student->parents->first();

                return [
                    'id' => $student->id,
                    'student_code' => $student->student_code,
                    'name' => trim($student->user->first_name . ' ' . $student->user->last_name),
                    'phone' => $student->user->phone ?? '—',
                    'email' => $student->user->email,
                    'gender' => $student->gender,
                    'branch' => $student->branch?->name ?? 'Main',
                    'batches' => $student->batches->map(fn ($b) => [
                        'id' => $b->id,
                        'name' => $b->name,
                        'course' => $b->course?->name,
                    ]),
                    'parent_name' => $primaryParent
                        ? trim($primaryParent->user->first_name . ' ' . $primaryParent->user->last_name)
                        : '—',
                    'parent_phone' => $primaryParent?->user?->phone ?? '—',
                    'risk_level' => $student->risk_level,
                ];
            });

        $institutionId = auth()->user()->institution_id;

        return Inertia::render('students/index', [
            'students' => $students,
            'batches' => Batch::with('course')->where('status', 'active')->get(['id', 'name', 'course_id']),
            'branches' => Branch::where('institution_id', $institutionId)->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'risk' => $risk ?: 'all',
                'batch_id' => $batchId ?: '',
            ],
        ]);
    }


    public function store(Request $request){
        $validated = $request->validate([
            'student_code' => 'required|string|unique:students,student_code',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'required|email|unique:users,email',
            'gender' => 'required|in:male,female,other',
            'branch_id' => 'nullable|exists:branches,id',
            'dob' => 'nullable|date',
            'address' => 'nullable|string|max:255',
            'branch_id' => 'nullable|exists:branches,id',
            'batch_id' => 'nullable|exists:batches,id',
            'parent_name' => 'required|string|max:255',
            'parent_phone' => 'nullable|string|max:20',
            'relationship_type' => 'nullable|string|in:father,mother,guardian',

        ]);
    }
}
