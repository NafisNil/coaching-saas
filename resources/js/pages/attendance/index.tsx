import AppLayout, { type BreadcrumbItem } from '@/layouts/app-layout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    BellRing,
    Calendar,
    CheckCircle2,
    Clock,
    Save,
    Users,
    XCircle,
} from 'lucide-react';
import { type FormEvent, useEffect } from 'react';

type AttendanceStatus = 'present' | 'absent' | 'late';

interface RosterEntry {
    student_id: number;
    student_code: string;
    name: string;
    parent_name: string | null;
    parent_phone: string | null;
    risk_level: 'normal' | 'attention_needed' | 'high_risk';
    status: AttendanceStatus;
    remarks: string;
    is_saved: boolean;
}

interface RecentAlert {
    id: number;
    guardian_name: string;
    guardian_phone: string;
    channel: string;
    message: string;
    status: string;
    created_at: string;
}

interface AttendanceIndexProps {
    batches: { id: number; name: string; course_name: string }[];
    selectedBatchId: number;
    selectedDate: string;
    hasExistingSubmission: boolean;
    schedules: { id: number; label: string }[];
    roster: RosterEntry[];
    recentAlerts: RecentAlert[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Attendance', href: '/attendance' },
];

export default function AttendanceIndex({
    batches,
    selectedBatchId,
    selectedDate,
    hasExistingSubmission,
    schedules,
    roster,
    recentAlerts,
}: AttendanceIndexProps) {
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;

    const form = useForm({
        batch_id: selectedBatchId,
        date: selectedDate,
        schedule_id: schedules[0]?.id ? String(schedules[0].id) : '',
        records: roster.map((r) => ({
            student_id: r.student_id,
            status: r.status,
            remarks: r.remarks,
        })),
    });

    useEffect(() => {
        form.setData({
            batch_id: selectedBatchId,
            date: selectedDate,
            schedule_id: schedules[0]?.id ? String(schedules[0].id) : '',
            records: roster.map((r) => ({
                student_id: r.student_id,
                status: r.status,
                remarks: r.remarks,
            })),
        });
    }, [selectedBatchId, selectedDate, roster]);

    const handleSelectionChange = (nextBatchId: number, nextDate: string) => {
        router.get(
            '/attendance',
            { batch_id: nextBatchId, date: nextDate },
            { preserveState: false },
        );
    };

    const updateStudentStatus = (studentId: number, status: AttendanceStatus) => {
        form.setData(
            'records',
            form.data.records.map((rec) =>
                rec.student_id === studentId ? { ...rec, status } : rec,
            ),
        );
    };

    const updateStudentRemarks = (studentId: number, remarks: string) => {
        form.setData(
            'records',
            form.data.records.map((rec) =>
                rec.student_id === studentId ? { ...rec, remarks } : rec,
            ),
        );
    };

    const markAll = (status: AttendanceStatus) => {
        form.setData(
            'records',
            form.data.records.map((rec) => ({ ...rec, status })),
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/attendance', {
            preserveScroll: true,
        });
    };

    const presentCount = form.data.records.filter((r) => r.status === 'present').length;
    const absentCount = form.data.records.filter((r) => r.status === 'absent').length;
    const lateCount = form.data.records.filter((r) => r.status === 'late').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daily Attendance" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            Daily Attendance & Parent Alerts
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Marking a student absent automatically updates their risk status and queues a guardian SMS alert.
                        </p>
                    </div>

                    {hasExistingSubmission && (
                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Recorded for {selectedDate}
                        </span>
                    )}
                </div>

                {/* Batch & Date Filter Bar */}
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-3 dark:border-gray-800 dark:bg-gray-900">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Select Batch
                        </label>
                        <select
                            value={selectedBatchId}
                            onChange={(e) =>
                                handleSelectionChange(Number(e.target.value), selectedDate)
                            }
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                        >
                            {batches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name} {b.course_name ? `(${b.course_name})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Attendance Date
                        </label>
                        <div className="relative mt-1.5">
                            <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) =>
                                    handleSelectionChange(selectedBatchId, e.target.value)
                                }
                                className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm dark:border-gray-700 dark:bg-gray-800"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Scheduled Class Slot (Optional)
                        </label>
                        <select
                            value={form.data.schedule_id}
                            onChange={(e) => form.setData('schedule_id', e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                        >
                            <option value="">General Batch Session</option>
                            {schedules.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Main Grid: Roll Call Table + Recent Parent Alerts */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    <form
                        onSubmit={handleSubmit}
                        className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs xl:col-span-2 dark:border-gray-800 dark:bg-gray-900"
                    >
                        {/* Live Counters & Bulk Action Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/70 px-5 py-3.5 dark:border-gray-800 dark:bg-gray-800/40">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                                    Present: {presentCount}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-50 px-2.5 py-1 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                                    Absent: {absentCount}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300">
                                    Late: {lateCount}
                                </span>
                            </div>

                            {roster.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => markAll('present')}
                                    className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                >
                                    Mark All Present
                                </button>
                            )}
                        </div>

                        {/* Roster Table */}
                        {roster.length === 0 ? (
                            <div className="p-10 text-center">
                                <Users className="mx-auto h-8 w-8 text-gray-400" />
                                <p className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                                    No active students enrolled in this batch
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                    Enroll students into this batch first to take daily attendance.
                                </p>
                                <Link
                                    href="/students"
                                    className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                                >
                                    Go to Students Directory
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                                        <thead className="bg-gray-50/50 text-xs uppercase text-gray-500 dark:bg-gray-800/30">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold">Student</th>
                                                <th className="px-4 py-3 font-semibold">Status</th>
                                                <th className="px-4 py-3 font-semibold">Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                            {roster.map((student) => {
                                                const current = form.data.records.find(
                                                    (r) => r.student_id === student.student_id,
                                                );
                                                const status = current?.status ?? 'present';

                                                return (
                                                    <tr key={student.student_id}>
                                                        <td className="px-4 py-3.5">
                                                            <div className="flex items-center gap-2">
                                                                <Link
                                                                    href={`/students/${student.student_id}`}
                                                                    className="font-semibold text-gray-900 hover:text-indigo-600 dark:text-gray-100"
                                                                >
                                                                    {student.name}
                                                                </Link>
                                                                {student.risk_level !== 'normal' && (
                                                                    <AlertTriangle
                                                                        className="h-3.5 w-3.5 text-amber-500"
                                                                        title="Flagged for attendance/academic attention"
                                                                    />
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-gray-500">
                                                                {student.student_code}
                                                                {student.parent_phone
                                                                    ? ` • Guardian: ${student.parent_phone}`
                                                                    : ''}
                                                            </p>
                                                        </td>

                                                        <td className="px-4 py-3.5">
                                                            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-700 dark:bg-gray-800">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateStudentStatus(
                                                                            student.student_id,
                                                                            'present',
                                                                        )
                                                                    }
                                                                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                                                        status === 'present'
                                                                            ? 'bg-emerald-600 text-white shadow-xs'
                                                                            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                                                                    }`}
                                                                >
                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    Present
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateStudentStatus(
                                                                            student.student_id,
                                                                            'absent',
                                                                        )
                                                                    }
                                                                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                                                        status === 'absent'
                                                                            ? 'bg-rose-600 text-white shadow-xs'
                                                                            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                                                                    }`}
                                                                >
                                                                    <XCircle className="h-3.5 w-3.5" />
                                                                    Absent
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        updateStudentStatus(
                                                                            student.student_id,
                                                                            'late',
                                                                        )
                                                                    }
                                                                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                                                        status === 'late'
                                                                            ? 'bg-amber-500 text-white shadow-xs'
                                                                            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400'
                                                                    }`}
                                                                >
                                                                    <Clock className="h-3.5 w-3.5" />
                                                                    Late
                                                                </button>
                                                            </div>
                                                        </td>

                                                        <td className="px-4 py-3.5">
                                                            <input
                                                                type="text"
                                                                placeholder="Optional note..."
                                                                value={current?.remarks ?? ''}
                                                                onChange={(e) =>
                                                                    updateStudentRemarks(
                                                                        student.student_id,
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                className="w-full min-w-[140px] rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/30">
                                    <p className="text-xs text-gray-500">
                                        {absentCount > 0
                                            ? `${absentCount} student(s) marked absent will trigger guardian alerts.`
                                            : 'All marked students are present or late.'}
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 disabled:opacity-50"
                                    >
                                        <Save className="h-4 w-4" />
                                        <span>
                                            {form.processing ? 'Saving...' : 'Submit Attendance'}
                                        </span>
                                    </button>
                                </div>
                            </>
                        )}
                    </form>

                    {/* Recent Automated Guardian Alerts Panel */}
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-3.5 dark:border-gray-800">
                            <BellRing className="h-4 w-4 text-indigo-600" />
                            <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                Automated Guardian Alerts
                            </h2>
                        </div>

                        <div className="mt-4 space-y-3">
                            {recentAlerts.length === 0 ? (
                                <p className="py-6 text-center text-xs text-gray-500">
                                    No absence alerts triggered yet.
                                </p>
                            ) : (
                                recentAlerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        className="rounded-lg border border-gray-100 bg-gray-50/70 p-3 dark:border-gray-800 dark:bg-gray-800/50"
                                    >
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                {alert.guardian_name} ({alert.guardian_phone})
                                            </span>
                                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                                {alert.channel} • {alert.status}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                                            {alert.message}
                                        </p>
                                        <p className="mt-1.5 text-[11px] text-gray-400">
                                            {alert.created_at}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}