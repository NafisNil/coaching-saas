import AppLayout, { type BreadcrumbItem } from '@/layouts/app-layout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Download,
    Eye,
    FileSpreadsheet,
    Plus,
    Search,
    Trash2,
    Upload,
    UserPlus,
    X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface BatchOption {
    id: number;
    name: string;
    course?: { id: number; name: string };
}

interface BranchOption {
    id: number;
    name: string;
}

interface StudentRow {
    id: number;
    student_code: string;
    name: string;
    phone: string;
    email: string;
    gender: string | null;
    branch: string;
    batches: { id: number; name: string; course?: string }[];
    parent_name: string;
    parent_phone: string;
    risk_level: 'normal' | 'attention_needed' | 'high_risk';
}

interface PaginatedStudents {
    data: StudentRow[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface StudentsIndexProps {
    students: PaginatedStudents;
    batches: BatchOption[];
    branches: BranchOption[];
    filters: {
        search: string;
        risk: string;
        batch_id: number | string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Students', href: '/students' },
];

export default function StudentsIndex({
    students,
    batches,
    branches,
    filters,
}: StudentsIndexProps) {
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);

    const [search, setSearch] = useState(filters.search);
    const [risk, setRisk] = useState(filters.risk);
    const [batchId, setBatchId] = useState(String(filters.batch_id));

    const createForm = useForm({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        student_code: '',
        gender: 'male',
        branch_id: branches[0]?.id ? String(branches[0].id) : '',
        batch_id: batches[0]?.id ? String(batches[0].id) : '',
        parent_name: '',
        parent_phone: '',
        relationship_type: 'father',
    });

    const importForm = useForm<{ file: File | null; branch_id: string }>({
        file: null,
        branch_id: branches[0]?.id ? String(branches[0].id) : '',
    });

    const handleFilter = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/students',
            { search, risk, batch_id: batchId },
            { preserveState: true, replace: true },
        );
    };

    const handleCreateSubmit = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/students', {
            onSuccess: () => {
                createForm.reset();
                setShowCreateModal(false);
            },
        });
    };

    const handleImportSubmit = (e: FormEvent) => {
        e.preventDefault();
        importForm.post('/students/import', {
            forceFormData: true,
            onSuccess: () => {
                importForm.reset('file');
                setShowImportModal(false);
            },
        });
    };

    const handleDelete = (student: StudentRow) => {
        if (confirm(`Remove ${student.name} (${student.student_code})?`)) {
            router.delete(`/students/${student.id}`);
        }
    };

    const riskBadge = (level: StudentRow['risk_level']) => {
        if (level === 'high_risk') {
            return (
                <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                    High Risk
                </span>
            );
        }
        if (level === 'attention_needed') {
            return (
                <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                    Attention
                </span>
            );
        }
        return (
            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                Normal
            </span>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Students Directory" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Flash Banner */}
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                        {flash.error}
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            Students & Guardians ({students.total})
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Enroll students, link primary guardians, or bulk import from CSV/Excel.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setShowImportModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                            <span>Bulk Import CSV</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Enroll Student</span>
                        </button>
                    </div>
                </div>

                {/* Search & Filters */}
                <form
                    onSubmit={handleFilter}
                    className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-4 dark:border-gray-800 dark:bg-gray-900"
                >
                    <div className="relative sm:col-span-2">
                        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, Student ID, or phone..."
                            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                        />
                    </div>

                    <select
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    >
                        <option value="">All Batches</option>
                        {batches.map((b) => (
                            <option key={b.id} value={b.id}>
                                {b.name}
                            </option>
                        ))}
                    </select>

                    <div className="flex gap-2">
                        <select
                            value={risk}
                            onChange={(e) => setRisk(e.target.value)}
                            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                        >
                            <option value="all">All Risk Levels</option>
                            <option value="high_risk">High Risk</option>
                            <option value="attention_needed">Attention Needed</option>
                            <option value="normal">Normal</option>
                        </select>

                        <button
                            type="submit"
                            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                        >
                            Filter
                        </button>
                    </div>
                </form>

                {/* Student Table */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-gray-900">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-800">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
                                <tr>
                                    <th className="px-4 py-3.5 font-semibold">Student</th>
                                    <th className="px-4 py-3.5 font-semibold">Batch & Course</th>
                                    <th className="px-4 py-3.5 font-semibold">Primary Guardian</th>
                                    <th className="px-4 py-3.5 font-semibold">Risk Status</th>
                                    <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {students.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                                            No students found matching your filters.
                                        </td>
                                    </tr>
                                ) : (
                                    students.data.map((student) => (
                                        <tr
                                            key={student.id}
                                            className="hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                                        >
                                            <td className="px-4 py-3.5">
                                                <Link
                                                    href={`/students/${student.id}`}
                                                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                                >
                                                    {student.name}
                                                </Link>
                                                <div className="mt-0.5 text-xs text-gray-500">
                                                    {student.student_code} • {student.phone}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {student.batches.length === 0 ? (
                                                    <span className="text-xs text-gray-400">Unassigned</span>
                                                ) : (
                                                    student.batches.map((b) => (
                                                        <div key={b.id}>
                                                            <span className="font-medium text-gray-900 dark:text-gray-100">
                                                                {b.name}
                                                            </span>
                                                            {b.course && (
                                                                <span className="block text-xs text-gray-500">
                                                                    {b.course}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="font-medium text-gray-900 dark:text-gray-100">
                                                    {student.parent_name}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {student.parent_phone}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">{riskBadge(student.risk_level)}</td>
                                            <td className="px-4 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <Link
                                                        href={`/students/${student.id}`}
                                                        className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 dark:hover:bg-gray-800"
                                                        title="View 360° Profile"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(student)}
                                                        className="rounded-lg p-1.5 text-gray-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                                        title="Delete Student"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Enroll Single Student Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <div className="flex items-center gap-2">
                                <UserPlus className="h-5 w-5 text-indigo-600" />
                                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    Enroll New Student & Guardian
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
                            <div>
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                    1. Student Details
                                </h3>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            First Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={createForm.data.first_name}
                                            onChange={(e) => createForm.setData('first_name', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Last Name
                                        </label>
                                        <input
                                            type="text"
                                            value={createForm.data.last_name}
                                            onChange={(e) => createForm.setData('last_name', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Student Phone
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="017XXXXXXXX"
                                            value={createForm.data.phone}
                                            onChange={(e) => createForm.setData('phone', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Custom Student ID (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Auto-generated if blank"
                                            value={createForm.data.student_code}
                                            onChange={(e) => createForm.setData('student_code', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Branch *
                                        </label>
                                        <select
                                            value={createForm.data.branch_id}
                                            onChange={(e) => createForm.setData('branch_id', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            {branches.map((br) => (
                                                <option key={br.id} value={br.id}>
                                                    {br.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Assign Batch
                                        </label>
                                        <select
                                            value={createForm.data.batch_id}
                                            onChange={(e) => createForm.setData('batch_id', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            <option value="">Select Batch Later</option>
                                            {batches.map((b) => (
                                                <option key={b.id} value={b.id}>
                                                    {b.name} {b.course ? `(${b.course.name})` : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                    2. Parent / Guardian Link (For Automated Alerts)
                                </h3>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Guardian Name
                                        </label>
                                        <input
                                            type="text"
                                            value={createForm.data.parent_name}
                                            onChange={(e) => createForm.setData('parent_name', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Guardian Phone (SMS/WhatsApp)
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="018XXXXXXXX"
                                            value={createForm.data.parent_phone}
                                            onChange={(e) => createForm.setData('parent_phone', e.target.value)}
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Relationship
                                        </label>
                                        <select
                                            value={createForm.data.relationship_type}
                                            onChange={(e) =>
                                                createForm.setData('relationship_type', e.target.value)
                                            }
                                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            <option value="father">Father</option>
                                            <option value="mother">Mother</option>
                                            <option value="guardian">Guardian</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Saving...' : 'Complete Enrollment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Bulk CSV Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                Bulk Import Students (CSV / Excel)
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowImportModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleImportSubmit} className="mt-4 space-y-4">
                            <div className="rounded-lg bg-indigo-50 p-3.5 text-xs text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
                                <p className="font-semibold">Required CSV Columns:</p>
                                <p className="mt-1 font-mono">
                                    Name, Phone, Parent Name, Parent Phone, Batch, Gender
                                </p>
                                <a
                                    href="/students/import/template"
                                    className="mt-2 inline-flex items-center gap-1.5 font-semibold text-indigo-600 underline dark:text-indigo-400"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    Download Sample CSV Template
                                </a>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                    Target Branch *
                                </label>
                                <select
                                    value={importForm.data.branch_id}
                                    onChange={(e) => importForm.setData('branch_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                >
                                    {branches.map((br) => (
                                        <option key={br.id} value={br.id}>
                                            {br.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                    Select CSV File *
                                </label>
                                <input
                                    type="file"
                                    accept=".csv,.txt"
                                    required
                                    onChange={(e) =>
                                        importForm.setData('file', e.target.files?.[0] ?? null)
                                    }
                                    className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowImportModal(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={importForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                                >
                                    <Upload className="h-4 w-4" />
                                    <span>{importForm.processing ? 'Importing...' : 'Upload & Import'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}