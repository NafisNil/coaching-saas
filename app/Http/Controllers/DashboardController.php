<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use App\Models\Attendance;
use App\Models\Student;
use App\Models\StudentInvoice;
use App\Models\StudentTopicAnalytic;
use App\Models\Schedule;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;


class DashboardController extends Controller
{
    //
    public function index()
    {
        $totalStudents = Student::count();
        $monthlyRevenue  = Payment::where('status', 'completed')->whereMonth('paid_at', now()->month)->whereYear('paid_at', now()->year)->sum('amount');
        $outstandingStats = StudentInvoice::whereIn('status', ['unpaid', 'partially_paid', 'overdue'])->selectRaw('COALESCE(SUM(total_amount - paid_amount), 0) as total_due, COUNT(*) as pending_count')->first();
        $totalAttendanceRecords = Attendance::count();
        $presentRecords = Attendance::whereIn('status', ['present', 'late'])->count();
        $attendanceRate = $totalAttendanceRecords > 0 ? ($presentRecords / $totalAttendanceRecords) * 100 : 0;

        $atRiskStudents = Student::with(['user', 'batches', 'latestRiskLog'])
            ->whereIn('risk_level', ['high_risk', 'attention_needed'])
            ->orderByRaw("FIELD(risk_level, 'high_risk', 'attention_needed')")
            ->take(5)
            ->get()
            ->map(fn ($student) => [
                'id' => $student->id,
                'code' => $student->student_code,
                'name' => trim($student->user->first_name . ' ' . $student->user->last_name),
                'batch' => $student->batches->first()?->name ?? 'Unassigned',
                'risk_level' => $student->risk_level,
                'reason' => $student->latestRiskLog?->reasons[0] ?? 'Requires academic review',
            ]);

            $learningGaps = StudentTopicAnalytic::with('topic.subject')
            ->select(
                'topic_id',
                DB::raw('ROUND(AVG(mastery_percentage), 1) as avg_mastery'),
                DB::raw('COUNT(CASE WHEN mastery_percentage < 60 THEN 1 END) as struggling_count'),
                DB::raw('COUNT(*) as total_assessed')
            )
            ->groupBy('topic_id')
            ->orderBy('avg_mastery', 'asc')
            ->take(5)
            ->get()
            ->map(fn ($item) => [
                'topic_id' => $item->topic_id,
                'topic_title' => $item->topic?->title ?? 'Unknown Topic',
                'subject_name' => $item->topic?->subject?->name ?? 'General',
                'avg_mastery' => (float) $item->avg_mastery,
                'struggling_count' => (int) $item->struggling_count,
                'total_assessed' => (int) $item->total_assessed,
            ]);

            $pendingInvoices = StudentInvoice::with('student.user')
            ->whereIn('status', ['unpaid', 'partially_paid', 'overdue'])
            ->orderBy('due_date', 'asc')
            ->take(5)
            ->get()
            ->map(fn ($inv) => [
                'id' => $inv->id,
                'invoice_number' => $inv->invoice_number,
                'student_name' => trim($inv->student->user->first_name . ' ' . $inv->student->user->last_name),
                'student_code' => $inv->student->student_code,
                'due_amount' => (float) ($inv->total_amount - $inv->paid_amount),
                'due_date' => $inv->due_date->format('d M, Y'),
                'status' => $inv->status,
            ]);

            $todayDay = strtolower(now()->format('l'));
        $todaysClasses = Schedule::with(['batch', 'subject', 'teacher.user'])
            ->where('day_of_week', $todayDay)
            ->orderBy('start_time')
            ->get()
            ->map(fn ($schedule) => [
                'id' => $schedule->id,
                'batch_name' => $schedule->batch->name,
                'subject_name' => $schedule->subject->name,
                'teacher_name' => trim($schedule->teacher->user->first_name . ' ' . $schedule->teacher->user->last_name),
                'room' => $schedule->room_number ?? 'TBA',
                'time' => date('h:i A', strtotime($schedule->start_time)) . ' - ' . date('h:i A', strtotime($schedule->end_time)),
            ]);


        return Inertia::render('Dashboard', [
            'stats' => [
                'total_students' => $totalStudents,
                'monthly_revenue' => (float) $monthlyRevenue,
                'outstanding_fees' => (float) ($outstandingStats->total_due ?? 0),
                'pending_invoices_count' => (int) ($outstandingStats->pending_count ?? 0),
                'attendance_rate' => $attendanceRate,
            ],
            'atRiskStudents' => $atRiskStudents,
            'learningGaps' => $learningGaps,
            'pendingInvoices' => $pendingInvoices,
            'todaysClasses' => $todaysClasses,
            'todayName' => ucfirst($todayDay),
        ]);
    }
}
