import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Banknote,
    BookOpen,
    CalendarCheck,
    Clock,
    CreditCard,
    Users,
} from 'lucide-react';

interface DashboardStats {
    total_students: number;
    monthly_revenue: number;
    outstanding_fees: number;
    pending_invoices_count: number;
    attendance_rate: number;
}

interface AtRiskStudent {
    id: number;
    code: string;
    name: string;
    batch: string;
    risk_level: 'high_risk' | 'attention_needed' | 'normal';
    reason: string;
}

interface LearningGap {
    topic_id: number;
    topic_title: string;
    subject_name: string;
    avg_mastery: number;
    struggling_count: number;
    total_assessed: number;
}

interface PendingInvoice {
    id: number;
    invoice_number: string;
    student_name: string;
    student_code: string;
    due_amount: number;
    due_date: string;
    status: string;
}

interface TodaysClass {
    id: number;
    batch_name: string;
    subject_name: string;
    teacher_name: string;
    room: string;
    time: string;
}

interface DashboardProps {
    stats: DashboardStats;
    atRiskStudents: AtRiskStudent[];
    learningGaps: LearningGap[];
    pendingInvoices: PendingInvoice[];
    todaysClasses: TodaysClass[];
    todayName: string;
}

interface SharedAuthProps {
    auth: {
        user?: {
            name: string;
            institution?: {
                id: number;
                name: string;
                currency: string;
            } | null;
        } | null;
    };
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Command Center',
        href: '/dashboard',
    },
];

export default function Dashboard({
    stats,
    atRiskStudents,
    learningGaps,
    pendingInvoices,
    todaysClasses,
    todayName,
}: DashboardProps) {
    const { auth } = usePage<SharedAuthProps>().props;
    const currency = auth.user?.institution?.currency || 'BDT';

    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getRiskBadge = (level: AtRiskStudent['risk_level']) => {
        if (level === 'high_risk') {
            return (
                <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                    High Risk
                </span>
            );
        }
        return (
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                Attention Needed
            </span>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Command Center" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Banner */}
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                            {auth.user?.institution?.name || 'Coaching Centre'} — Command Center
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Actionable student insights, attendance alerts, and fee tracking for today.
                        </p>
                    </div>
                    <span className="inline-flex w-fit items-center rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {todayName} Overview
                    </span>
                </div>

                {/* Top KPI Cards */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Total Students
                            </span>
                            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                                <Users className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            {stats.total_students}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">Active across batches</p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Monthly Revenue
                            </span>
                            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                                <Banknote className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            {formatMoney(stats.monthly_revenue)}
                        </p>
                        <p className="mt-1 text-xs text-emerald-600">Collected this month</p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Outstanding Fees
                            </span>
                            <div className="rounded-lg bg-rose-50 p-2 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                                <CreditCard className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            {formatMoney(stats.outstanding_fees)}
                        </p>
                        <p className="mt-1 text-xs text-rose-600">
                            Across {stats.pending_invoices_count} pending invoice(s)
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Attendance Rate
                            </span>
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                                <CalendarCheck className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                            {stats.attendance_rate}%
                        </p>
                        <p className="mt-1 text-xs text-gray-500">Overall batch presence</p>
                    </div>
                </div>

                {/* Middle Intelligence Row: Risk Monitor + Learning Gaps */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Students Requiring Attention */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    Students Requiring Attention
                                </h2>
                            </div>
                            <span className="text-xs font-medium text-gray-500">
                                {atRiskStudents.length} Flagged
                            </span>
                        </div>

                        <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
                            {atRiskStudents.length === 0 ? (
                                <p className="py-6 text-center text-sm text-gray-500">
                                    All students are currently in normal standing.
                                </p>
                            ) : (
                                atRiskStudents.map((student) => (
                                    <div
                                        key={student.id}
                                        className="flex items-start justify-between gap-4 py-3.5"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                {student.name}{' '}
                                                <span className="font-normal text-gray-400">
                                                    ({student.code})
                                                </span>
                                            </p>
                                            <p className="text-xs text-gray-500">{student.batch}</p>
                                            <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                                {student.reason}
                                            </p>
                                        </div>
                                        {getRiskBadge(student.risk_level)}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Topic Learning Gap Detection */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-indigo-600" />
                                <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    Topic Learning Gaps
                                </h2>
                            </div>
                            <span className="text-xs font-medium text-gray-500">
                                Lowest Mastery Topics
                            </span>
                        </div>

                        <div className="mt-4 space-y-4">
                            {learningGaps.length === 0 ? (
                                <p className="py-6 text-center text-sm text-gray-500">
                                    No exam topic analytics recorded yet.
                                </p>
                            ) : (
                                learningGaps.map((gap) => (
                                    <div key={gap.topic_id} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-sm">
                                            <div>
                                                <span className="font-medium text-gray-900 dark:text-gray-100">
                                                    {gap.topic_title}
                                                </span>
                                                <span className="ml-2 text-xs text-gray-500">
                                                    ({gap.subject_name})
                                                </span>
                                            </div>
                                            <span className="font-semibold text-gray-700 dark:text-gray-300">
                                                {gap.avg_mastery}% mastery
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                            <div
                                                className={`h-full rounded-full ${
                                                    gap.avg_mastery < 50
                                                        ? 'bg-red-500'
                                                        : gap.avg_mastery < 75
                                                        ? 'bg-amber-500'
                                                        : 'bg-emerald-500'
                                                }`}
                                                style={{ width: `${gap.avg_mastery}%` }}
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            {gap.struggling_count} of {gap.total_assessed} student(s) scored below 60%
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Bottom Operational Row: Pending Invoices + Today's Schedule */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Pending Fees Table */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
                        <h2 className="border-b border-gray-100 pb-4 text-base font-semibold text-gray-900 dark:border-gray-800 dark:text-gray-100">
                            Pending & Overdue Fees
                        </h2>
                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                                <thead>
                                    <tr className="text-xs uppercase text-gray-500">
                                        <th className="pb-3 font-medium">Student</th>
                                        <th className="pb-3 font-medium">Invoice</th>
                                        <th className="pb-3 font-medium">Due Date</th>
                                        <th className="pb-3 font-medium">Balance Due</th>
                                        <th className="pb-3 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {pendingInvoices.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-6 text-center text-gray-500">
                                                No pending invoices.
                                            </td>
                                        </tr>
                                    ) : (
                                        pendingInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td className="py-3 font-medium text-gray-900 dark:text-gray-100">
                                                    {inv.student_name}{' '}
                                                    <span className="text-xs text-gray-400">
                                                        ({inv.student_code})
                                                    </span>
                                                </td>
                                                <td className="py-3 text-gray-600 dark:text-gray-400">
                                                    {inv.invoice_number}
                                                </td>
                                                <td className="py-3 text-gray-600 dark:text-gray-400">
                                                    {inv.due_date}
                                                </td>
                                                <td className="py-3 font-semibold text-gray-900 dark:text-gray-100">
                                                    {formatMoney(inv.due_amount)}
                                                </td>
                                                <td className="py-3">
                                                    <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium capitalize text-amber-700">
                                                        {inv.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Today's Classes */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center gap-2 border-b border-gray-100 pb-4 dark:border-gray-800">
                            <Clock className="h-5 w-5 text-indigo-600" />
                            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                Today&apos;s Classes ({todayName})
                            </h2>
                        </div>

                        <div className="mt-4 space-y-3">
                            {todaysClasses.length === 0 ? (
                                <p className="py-6 text-center text-sm text-gray-500">
                                    No classes scheduled for {todayName}.
                                </p>
                            ) : (
                                todaysClasses.map((cls) => (
                                    <div
                                        key={cls.id}
                                        className="rounded-lg border border-gray-100 bg-gray-50 p-3.5 dark:border-gray-800 dark:bg-gray-800/50"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                                {cls.time}
                                            </span>
                                            <span className="rounded bg-white px-2 py-0.5 text-xs font-medium text-gray-600 shadow-sm dark:bg-gray-800 dark:text-gray-300">
                                                {cls.room}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                            {cls.subject_name} — {cls.batch_name}
                                        </p>
                                        <p className="text-xs text-gray-500">Instructor: {cls.teacher_name}</p>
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
