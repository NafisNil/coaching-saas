import AppLayout, { type BreadcrumbItem } from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { BookOpen, Layers, Plus, Trash2, Users, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface BatchItem {
    id: number;
    name: string;
    course_name: string;
    course_code: string;
    branch_name: string;
    academic_year: string;
    students_count: number;
    max_capacity: number;
    status: 'active' | 'completed' | 'archived';
}

interface CourseItem {
    id: number;
    name: string;
    code: string | null;
    description: string | null;
    batches_count: number;
    subjects: { id: number; name: string; code: string | null }[];
}

interface BatchesIndexProps {
    batches: BatchItem[];
    courses: CourseItem[];
    branches: { id: number; name: string }[];
    academicYears: { id: number; name: string; is_current: boolean }[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Courses & Batches', href: '/batches' },
];

export default function BatchesIndex({
    batches,
    courses,
    branches,
    academicYears,
}: BatchesIndexProps) {
    const { flash } = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const [showBatchModal, setShowBatchModal] = useState(false);
    const [showCourseModal, setShowCourseModal] = useState(false);
    const [subjectCourseId, setSubjectCourseId] = useState<number | null>(null);

    const batchForm = useForm({
        name: '',
        course_id: courses[0]?.id ? String(courses[0].id) : '',
        branch_id: branches[0]?.id ? String(branches[0].id) : '',
        academic_year_id: academicYears[0]?.id ? String(academicYears[0].id) : '',
        max_capacity: '40',
        status: 'active',
    });

    const courseForm = useForm({
        name: '',
        code: '',
        description: '',
    });

    const subjectForm = useForm({
        course_id: '',
        name: '',
        code: '',
    });

    const handleCreateBatch = (e: FormEvent) => {
        e.preventDefault();
        batchForm.post('/batches', {
            onSuccess: () => {
                batchForm.reset('name');
                setShowBatchModal(false);
            },
        });
    };

    const handleCreateCourse = (e: FormEvent) => {
        e.preventDefault();
        courseForm.post('/batches/courses', {
            onSuccess: () => {
                courseForm.reset();
                setShowCourseModal(false);
            },
        });
    };

    const openAddSubject = (courseId: number) => {
        setSubjectCourseId(courseId);
        subjectForm.setData({ course_id: String(courseId), name: '', code: '' });
    };

    const handleCreateSubject = (e: FormEvent) => {
        e.preventDefault();
        subjectForm.post('/batches/subjects', {
            onSuccess: () => {
                subjectForm.reset();
                setSubjectCourseId(null);
            },
        });
    };

    const handleDeleteBatch = (batch: BatchItem) => {
        if (confirm(`Delete batch "${batch.name}"?`)) {
            router.delete(`/batches/${batch.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Courses & Batches" />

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
                            Courses, Subjects & Batches
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Organize academic programs, subject syllabi, and active student batches.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setShowCourseModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 shadow-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            <BookOpen className="h-4 w-4 text-indigo-600" />
                            <span>New Course</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowBatchModal(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Create Batch</span>
                        </button>
                    </div>
                </div>

                {/* Active Batches Grid */}
                <div>
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gray-500">
                        <Layers className="h-4 w-4 text-indigo-600" />
                        <span>Active & Scheduled Batches ({batches.length})</span>
                    </h2>

                    {batches.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900">
                            No batches created yet. Create a course first, then add your first batch.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {batches.map((batch) => {
                                const fillPercent = Math.min(
                                    100,
                                    Math.round((batch.students_count / batch.max_capacity) * 100),
                                );

                                return (
                                    <div
                                        key={batch.id}
                                        className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                                        {batch.course_name}
                                                    </span>
                                                    <h3 className="mt-2 text-base font-bold text-gray-900 dark:text-gray-100">
                                                        {batch.name}
                                                    </h3>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteBatch(batch)}
                                                    className="rounded-lg p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                                    title="Delete Batch"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {batch.branch_name} • {batch.academic_year}
                                            </p>
                                        </div>

                                        <div className="mt-5 border-t border-gray-100 pt-3.5 dark:border-gray-800">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="flex items-center gap-1.5 font-medium text-gray-600 dark:text-gray-400">
                                                    <Users className="h-3.5 w-3.5" />
                                                    Enrollment
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                    {batch.students_count} / {batch.max_capacity} seats
                                                </span>
                                            </div>
                                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                                <div
                                                    className="h-full rounded-full bg-indigo-600"
                                                    style={{ width: `${fillPercent}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Courses & Subjects Directory */}
                <div>
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gray-500">
                        <BookOpen className="h-4 w-4 text-indigo-600" />
                        <span>Courses & Subjects ({courses.length})</span>
                    </h2>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {courses.map((course) => (
                            <div
                                key={course.id}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                            {course.name}{' '}
                                            {course.code && (
                                                <span className="font-mono text-xs font-normal text-gray-400">
                                                    ({course.code})
                                                </span>
                                            )}
                                        </h3>
                                        {course.description && (
                                            <p className="mt-0.5 text-xs text-gray-500">
                                                {course.description}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => openAddSubject(course.id)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-gray-800 dark:text-gray-300"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Add Subject</span>
                                    </button>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {course.subjects.length === 0 ? (
                                        <span className="text-xs text-gray-400">
                                            No subjects added yet.
                                        </span>
                                    ) : (
                                        course.subjects.map((sub) => (
                                            <span
                                                key={sub.id}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                                            >
                                                <span>{sub.name}</span>
                                                {sub.code && (
                                                    <span className="font-mono text-[10px] text-gray-400">
                                                        {sub.code}
                                                    </span>
                                                )}
                                            </span>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Create Batch Modal */}
            {showBatchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <h2 className="text-lg font-bold">Create New Batch</h2>
                            <button
                                type="button"
                                onClick={() => setShowBatchModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateBatch} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-medium">Batch Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. HSC Physics Evening Batch B"
                                    value={batchForm.data.name}
                                    onChange={(e) => batchForm.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium">Course *</label>
                                    <select
                                        required
                                        value={batchForm.data.course_id}
                                        onChange={(e) => batchForm.setData('course_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <option value="">Select Course</option>
                                        {courses.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">Branch *</label>
                                    <select
                                        required
                                        value={batchForm.data.branch_id}
                                        onChange={(e) => batchForm.setData('branch_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {branches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium">Max Seat Capacity *</label>
                                    <input
                                        type="number"
                                        min={1}
                                        required
                                        value={batchForm.data.max_capacity}
                                        onChange={(e) =>
                                            batchForm.setData('max_capacity', e.target.value)
                                        }
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">Status</label>
                                    <select
                                        value={batchForm.data.status}
                                        onChange={(e) => batchForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowBatchModal(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium dark:border-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={batchForm.processing}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Save Batch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Course Modal */}
            {showCourseModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <h2 className="text-lg font-bold">Create New Course</h2>
                            <button
                                type="button"
                                onClick={() => setShowCourseModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateCourse} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-medium">Course Title *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Medical Admission 2026"
                                    value={courseForm.data.name}
                                    onChange={(e) => courseForm.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium">Course Code</label>
                                <input
                                    type="text"
                                    placeholder="e.g. MED-26"
                                    value={courseForm.data.code}
                                    onChange={(e) => courseForm.setData('code', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium">Description</label>
                                <textarea
                                    rows={2}
                                    value={courseForm.data.description}
                                    onChange={(e) =>
                                        courseForm.setData('description', e.target.value)
                                    }
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCourseModal(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium dark:border-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={courseForm.processing}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Create Course
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Subject Modal */}
            {subjectCourseId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <h2 className="text-lg font-bold">Add Subject to Course</h2>
                            <button
                                type="button"
                                onClick={() => setSubjectCourseId(null)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleCreateSubject} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-medium">Subject Name *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Chemistry 1st Paper"
                                    value={subjectForm.data.name}
                                    onChange={(e) => subjectForm.setData('name', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium">Subject Code</label>
                                <input
                                    type="text"
                                    placeholder="e.g. CHEM-101"
                                    value={subjectForm.data.code}
                                    onChange={(e) => subjectForm.setData('code', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSubjectCourseId(null)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium dark:border-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={subjectForm.processing}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Add Subject
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}