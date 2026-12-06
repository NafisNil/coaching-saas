import AppLayout, { type BreadcrumbItem } from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import { AlertTriangle, BookOpen, CalendarCheck, CreditCard, Phone, User } from 'lucide-react';
import { useState } from 'react';

interface StudentShowProps {
    student: {
        id: number;
        student_code: string;
        name: string;
        email: string;
        phone: string;
        gender: string;
        dob: string;
        address: string;
        branch: string;
        risk_level: 'normal' | 'attention_needed' | 'high_risk';
        attendance_rate: number;
        avg_score: number | null;
        total_due: number;
        batches: { id: number; name: string; course?: string; status: string }[];
        parents: {
            id: number;
            name: string;
            phone: string;
            email: string;
            relationship: string;
            is_primary: boolean;
        }[];
        risk_logs: {
            id: number;
            new_level: string;
            reasons: string[];
            calculated_at: string;
        }[];
    };
    attendances: { id: number; date: string; batch: string; status: string; method: string }[];
    examResults: {
        id: number;
        exam_title: string;
        subject: string;
        marks_obtained: number;
        total_marks: number;
        percentage: number;
        grade: string;
    }[];
    invoices: {
        id: number;
        invoice_number: string;
        total_amount: number;
        paid_amount: number;
        due_date: string;
        status: string;
    }[];
}

export default function StudentShow({
    student,
    attendances,
    examResults,
    invoices,
}: StudentShowProps) {
    const { auth } = usePage<{ auth: { user?: { institution?: { currency?: string } } } }>().props;
    const currency = auth.user?.institution?.currency || 'BDT';
    const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'exams' | 'fees'>('overview');

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Students', href: '/students' },
        { title: student.name, href: `/students/${student.id}` },
    ];

    const tabs = [
        { id: 'overview', label: 'Overview', icon: User },
        { id: 'attendance', label: `Attendance (${attendances.length})`, icon: CalendarCheck },
        { id: 'exams', label: `Exams (${examResults.length})`, icon: BookOpen },
        { id: 'fees', label: `Fees (${invoices.length})`, icon: CreditCard },
    ] as const;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${student.name} — Student Profile`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Profile Header Card */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
                                {student.name.charAt(0)}
                            </div>
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                        {student.name}
                                    </h1>
                                    <span className="rounded-md bg-gray-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                        {student.student_code}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                    {student.batches.map((b) => `${b.name} (${b.course})`).join(', ') ||
                                        'No active batch'}{' '}
                                    • {student.branch}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 rounded-xl bg-gray-50 p-3.5 text-center dark:bg-gray-800/60">
                            <div>
                                <p className="text-xs text-gray-500">Attendance</p>
                                <p className="mt-0.5 text-base font-bold text-gray-900 dark:text-gray-100">
                                    {student.attendance_rate}%
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Avg Score</p>
                                <p className="mt-0.5 text-base font-bold text-gray-900 dark:text-gray-100">
                                    {student.avg_score !== null ? `${student.avg_score}%` : '—'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Due Balance</p>
                                <p className="mt-0.5 text-base font-bold text-rose-600">
                                    {currency} {student.total_due}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="mt-6 flex gap-2 border-b border-gray-100 dark:border-gray-800">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                                        active
                                            ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                            : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                                    }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tab 1: Overview */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                Guardians & Emergency Contacts
                            </h2>
                            <div className="mt-4 space-y-3">
                                {student.parents.length === 0 ? (
                                    <p className="text-sm text-gray-500">No guardian linked yet.</p>
                                ) : (
                                    student.parents.map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between rounded-lg border border-gray-100 p-3.5 dark:border-gray-800"
                                        >
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-gray-100">
                                                    {p.name}{' '}
                                                    <span className="text-xs font-normal capitalize text-gray-500">
                                                        ({p.relationship})
                                                    </span>
                                                </p>
                                                <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                                                    <Phone className="h-3.5 w-3.5" />
                                                    {p.phone}
                                                </p>
                                            </div>
                                            {p.is_primary && (
                                                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                                                    Primary Alert Contact
                                                </span>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                                    Academic Attention History
                                </h2>
                            </div>
                            <div className="mt-4 space-y-3">
                                {student.risk_logs.length === 0 ? (
                                    <p className="text-sm text-gray-500">
                                        No risk alerts triggered for this student.
                                    </p>
                                ) : (
                                    student.risk_logs.map((log) => (
                                        <div
                                            key={log.id}
                                            className="rounded-lg bg-amber-50/60 p-3.5 text-xs dark:bg-amber-950/30"
                                        >
                                            <div className="flex justify-between font-semibold text-amber-800 dark:text-amber-300">
                                                <span className="uppercase">{log.new_level.replace('_', ' ')}</span>
                                                <span>{log.calculated_at}</span>
                                            </div>
                                            <ul className="mt-1.5 list-disc pl-4 text-gray-700 dark:text-gray-300">
                                                {log.reasons.map((r, i) => (
                                                    <li key={i}>{r}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab 2: Attendance */}
                {activeTab === 'attendance' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                            <thead>
                                <tr className="text-xs uppercase text-gray-500">
                                    <th className="pb-3">Date</th>
                                    <th className="pb-3">Batch</th>
                                    <th className="pb-3">Method</th>
                                    <th className="pb-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {attendances.map((att) => (
                                    <tr key={att.id}>
                                        <td className="py-3 font-medium">{att.date}</td>
                                        <td className="py-3 text-gray-600">{att.batch}</td>
                                        <td className="py-3 capitalize text-gray-500">{att.method}</td>
                                        <td className="py-3 capitalize font-semibold">{att.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Tab 3: Exams */}
                {activeTab === 'exams' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                            <thead>
                                <tr className="text-xs uppercase text-gray-500">
                                    <th className="pb-3">Exam</th>
                                    <th className="pb-3">Subject</th>
                                    <th className="pb-3">Score</th>
                                    <th className="pb-3">Percentage</th>
                                    <th className="pb-3">Grade</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {examResults.map((res) => (
                                    <tr key={res.id}>
                                        <td className="py-3 font-medium">{res.exam_title}</td>
                                        <td className="py-3 text-gray-600">{res.subject}</td>
                                        <td className="py-3">
                                            {res.marks_obtained} / {res.total_marks}
                                        </td>
                                        <td className="py-3 font-semibold">{res.percentage}%</td>
                                        <td className="py-3">{res.grade}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Tab 4: Fees */}
                {activeTab === 'fees' && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                            <thead>
                                <tr className="text-xs uppercase text-gray-500">
                                    <th className="pb-3">Invoice #</th>
                                    <th className="pb-3">Due Date</th>
                                    <th className="pb-3">Total</th>
                                    <th className="pb-3">Paid</th>
                                    <th className="pb-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {invoices.map((inv) => (
                                    <tr key={inv.id}>
                                        <td className="py-3 font-medium">{inv.invoice_number}</td>
                                        <td className="py-3 text-gray-600">{inv.due_date}</td>
                                        <td className="py-3">
                                            {currency} {inv.total_amount}
                                        </td>
                                        <td className="py-3 text-emerald-600">
                                            {currency} {inv.paid_amount}
                                        </td>
                                        <td className="py-3 capitalize font-medium">{inv.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}