<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Student;
use App\Models\Batch;
use App\Models\Branch;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\ParentModel;
use App\Models\ExamResult;
use App\Models\Attendance;
use App\Models\StudentInvoice;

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
            'student_code' => 'nullable|string|unique:students,student_code',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|unique:users,email',
            'gender' => 'required|in:male,female,other',
            'branch_id' => 'nullable|exists:branches,id',
            'dob' => 'nullable|date',
            'address' => 'nullable|string|max:255',

            'batch_id' => 'nullable|exists:batches,id',
            'parent_name' => 'required|string|max:255',
            'parent_phone' => 'nullable|string|max:20',
            'relationship_type' => 'nullable|string|in:father,mother,guardian',

        ]);

        $authUser = $request->user();
        DB::transaction(function () use ($validated, $authUser) {
            $this->enrollStudentRecord($authUser->institution_id, $validated);
        });
        return redirect()->route('students.index')->with('success', 'Student created successfully');
    }

    public function show(Student $student)
    {
        $student = $student->load('user', 'branch', 'batches.course', 'parents.user','riskLogs');
        $attendances = Attendance::with('batch')
            ->where('student_id', $student->id)->latest('date')->take(10)
            ->get();
        $totalAtt = Attendance::where('student_id', $student->id)->count();
        $presentAtt = Attendance::where('student_id', $student->id)
            ->whereIn('status', ['present', 'late'])
            ->count();
        $attendanceRate = $totalAtt > 0 ? round(($presentAtt / $totalAtt) * 100, 1) : 100;
        $examResults = ExamResult::with('exam.subject')
            ->where('student_id', $student->id)
            ->latest('created_at')
            ->take(10)
            ->get();
        $avgScore = $examResults->count() > 0 ? round($examResults->avg('percentage'), 1) : null;
        $invoices = StudentInvoice::with('payments')
            ->where('student_id', $student->id)
            ->latest('created_at')
            ->take(10)
            ->get();
        $totalDue = $invoices->sum(fn ($inv) => max(0, $inv->total_amount - $inv->paid_amount));

        return Inertia::render('students/show', [
            'student' => [
                'id' => $student->id,
                'student_code' => $student->student_code,
                'name' => trim($student->user->first_name . ' ' . $student->user->last_name),
                'email' => $student->user->email,
                'phone' => $student->user->phone ?? '—',
                'gender' => $student->gender ?? 'Not specified',
                'dob' => $student->dob ?? 'Not specified',
                'address' => $student->address ?? 'Not provided',
                'branch' => $student->branch?->name ?? 'Main Branch',
                'risk_level' => $student->risk_level,
                'attendance_rate' => $attendanceRate,
                'avg_score' => $avgScore,
                'total_due' => (float) $totalDue,
                'batches' => $student->batches->map(fn ($b) => [
                    'id' => $b->id,
                    'name' => $b->name,
                    'course' => $b->course?->name,
                    'status' => $b->pivot->status,
                ]),
                'parents' => $student->parents->map(fn ($p) => [
                    'id' => $p->id,
                    'name' => trim($p->user->first_name . ' ' . $p->user->last_name),
                    'phone' => $p->user->phone ?? '—',
                    'email' => $p->user->email,
                    'relationship' => $p->pivot->relationship_type,
                    'is_primary' => (bool) $p->pivot->is_primary_contact,
                ]),
                'risk_logs' => $student->riskLogs->map(fn ($log) => [
                    'id' => $log->id,
                    'new_level' => $log->new_level,
                    'reasons' => $log->reasons,
                    'calculated_at' => $log->calculated_at->format('d M, Y h:i A'),
                ]),
            ],
            'attendances' => $attendances->map(fn ($a) => [
                'id' => $a->id,
                'date' => $a->date,
                'batch' => $a->batch?->name ?? '—',
                'status' => $a->status,
                'method' => $a->method,
            ]),
            'examResults' => $examResults->map(fn ($r) => [
                'id' => $r->id,
                'exam_title' => $r->exam?->title ?? 'Exam',
                'subject' => $r->exam?->subject?->name ?? '—',
                'marks_obtained' => (float) $r->marks_obtained,
                'total_marks' => (float) ($r->exam?->total_marks ?? 0),
                'percentage' => (float) $r->percentage,
                'grade' => $r->grade ?? '—',
            ]),
            'invoices' => $invoices->map(fn ($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'total_amount' => (float) $inv->total_amount,
                'paid_amount' => (float) $inv->paid_amount,
                'due_date' => $inv->due_date->format('d M, Y'),
                'status' => $inv->status,
            ]),
        ]);
    
    }


    public function downloadTemplate()
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="student_import_template.csv"',
        ];

        return response()->stream(function () {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Name', 'Phone', 'Parent Name', 'Parent Phone', 'Batch', 'Gender']);
            fputcsv($handle, ['Nafisa Tabassum', '01711000001', 'Kamrul Hasan', '01811000001', 'Physics Batch A', 'female']);
            fputcsv($handle, ['Tanvir Hossain', '01711000002', 'Delwar Hossain', '01811000002', 'Physics Batch A', 'male']);
            fclose($handle);
        }, 200, $headers);
    }

    public function import(Request $request){
        $request->validate([
            'file' => 'required|mimes:csv,txt',
            'branch_id' => 'required|integer|exists:branches,id',
        ]);

       $authUser = $request->user();
       $institutionId = $authUser->institution_id;
       $branchId = $request->integer('branch_id');
       $path = $request->file('file')->getRealPath();
       $handle = fopen($path, 'r');
       $header = fgetcsv($handle);
       if (!$header) {
           fclose($handle);
           return response()->json(['error' => 'Invalid CSV header'], 422);
       }
       $importedCount = 0;
       DB::transaction(function () use ($handle, $institutionId, $branchId, &$importedCount) {
            while (($row = fgetcsv($handle)) !== false) {
                $fullName = trim($row[0] ?? '');
                if ($fullName === '') {
                    continue;
                }

                $parts = explode(' ', $fullName, 2);
                $batchName = trim($row[4] ?? '');
                $batch = $batchName !== ''
                    ? Batch::where('name', 'like', $batchName)->first()
                    : null;

                $gender = strtolower(trim($row[5] ?? ''));
                if (! in_array($gender, ['male', 'female', 'other'], true)) {
                    $gender = null;
                }

                $this->enrollStudentRecord($institutionId, [
                    'first_name' => $parts[0],
                    'last_name' => $parts[1] ?? '',
                    'phone' => trim($row[1] ?? '') ?: null,
                    'parent_name' => trim($row[2] ?? '') ?: null,
                    'parent_phone' => trim($row[3] ?? '') ?: null,
                    'branch_id' => $branchId,
                    'batch_id' => $batch?->id,
                    'gender' => $gender,
                    'relationship_type' => 'guardian',
                ]);

                $importedCount++;
            }
        });
       fclose($handle);
       return redirect()->route('students.index')->with('success', "Successfully imported {$importedCount} student(s).");
    }

    public function destroy(Student $student)
    {
        DB::transaction(function () use ($student) {
            $user = $student->user;
            $student->delete();
            if ($user) {
                $user->delete();
            }
        });
       return redirect()->route('students.index')->with('success', 'Student removed.');
    }

    private function enrollStudentRecord(int $institutionId, array $data)
    {
        $nextNumber = Student::withoutGlobalScopes()
            ->where('institution_id', $institutionId)
            ->count() + 1;
        $studentCode = !empty($data['student_code']) ? $data['student_code'] : 'ST-' . $nextNumber;
        $email = !empty($data['email']) ? $data['email'] : 'student' . $nextNumber . '@example.com';
        $studentUser = User::create([
            'institution_id' => $institutionId,
            'branch_id' => $data['branch_id'] ?? null,
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $email,
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make('password'),
            'user_type' => 'student'
        ]);

        $studentUser->assignRole('student');

        $student = Student::create([
            'institution_id' => $institutionId,
            'branch_id' => $data['branch_id'],
            'user_id' => $studentUser->id,
            'student_code' => $studentCode,
            'gender' => $data['gender'] ?? null,
            'dob' => $data['dob'] ?? null,
            'address' => $data['address'] ?? null,
            'risk_level' => 'normal',
        ]);

        if (!empty($data['batch_id'])) {
            $student->batches()->attach($data['batch_id'], ['status' => 'active']);
        }

        if (!empty($data['parent_name']) || !empty($data['parent_phone'])) {
            $parentPhone = $data['parent_phone'] ?? null;
            $parentUser = $parentPhone ? User::where('institution_id', $institutionId)
                ->where('phone', $parentPhone)
                ->where('user_type', 'parent')
                ->first() : null;

            if (!$parentUser) {
                $parentParts = explode(' ', trim($data['parent_name'] ?? 'Guardian'), 2);
                $parentUser = User::create([
                    'institution_id' => $institutionId,
                    'branch_id' => $data['branch_id'] ?? null,
                    'first_name' => $parentParts[0],
                    'last_name' => $parentParts[1] ?? '',
                    'email' => $parentPhone ? 'parent' . $parentPhone . '@example.com' : null,
                    'phone' => $parentPhone,
                    'password' => Hash::make('password'),
                    'user_type' => 'parent'
                ]);
                $parentUser->assignRole('parent');
            }

            $parentProfile = ParentModel::firstOrCreate(
                ['user_id' => $parentUser->id],
                ['institution_id' => $institutionId]
            );
            $parentProfile->students()->syncWithoutDetaching([$student->id => ['relationship_type' => $data['relationship_type'] ?? 'guardian', 'is_primary_contact' => true]]);
        }

        return $student;
    }
}
