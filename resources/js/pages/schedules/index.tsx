import AppLayout, { type BreadcrumbItem } from '@/layouts/app-layout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { CalendarDays, Clock, MapPin, Plus, Trash2, User, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface ScheduleSlot {
    id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    batch_id: number;
    batch_name: string;
    course_name: string;
    subject_name: string;
    teacher_name: string;
    room_number: string;
    branch_name: string;
}

interface SchedulesIndexProps {
    schedules: ScheduleSlot[];
    batches: { id: number; name: string; course_id: number; branch_id: number }[];
    subjects: { id: number; name: string; course_id: number }[];
    teachers: { id: number; name: string; designation: string | null }[];
    filters: { batch_id: number | string; teacher_id: number | string };
}

const DAYS = [
    'saturday',
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
] as const;

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Class Schedule', href: '/schedules' },
];

export default function SchedulesIndex({
    schedules,
    batches,
    subjects,
    teachers,
    filters,
}: SchedulesIndexProps) {
    const { flash } = usePage<{ flash?: { success?: string } }>().props;
    const [showModal, setShowModal] = useState(false);
    const [batchFilter, setBatchFilter] = useState(String(filters.batch_id));
    const [teacherFilter, setTeacherFilter] = useState(String(filters.teacher_id));

    const form = useForm({
        batch_id: batches[0]?.id ? String(batches[0].id) : '',
        subject_id: subjects[0]?.id ? String(subjects[0].id) : '',
        teacher_id: teachers[0]?.id ? String(teachers[0].id) : '',
        room_number: 'Room 101',
        day_of_week: 'saturday',
        start_time: '18:00',
        end_time: '19:30',
    });

    const handleFilter = (nextBatch: string, nextTeacher: string) => {
        router.get(
            '/schedules',
            { batch_id: nextBatch, teacher_id: nextTeacher },
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/schedules', {
            onSuccess: () => {
                setShowModal(false);
            },
        });
    };

    const handleDelete = (slot: ScheduleSlot) => {
        if (confirm(`Remove ${slot.subject_name} (${slot.batch_name}) on ${slot.day_of_week}?`)) {
            router.delete(`/schedules/${slot.id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Weekly Class Schedule" />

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
                            Weekly Class Routine
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Manage batch timetables with automatic teacher and classroom overlap checks.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowModal(true)}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Add Class Slot</span>
                    </button>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xs sm:grid-cols-2 dark:border-gray-800 dark:bg-gray-900">
                    <select
                        value={batchFilter}
                        onChange={(e) => {
                            setBatchFilter(e.target.value);
                            handleFilter(e.target.value, teacherFilter);
                        }}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                    >
                        <option value="">All Batches</option>
                        {batches.map((b) => (
                            <option key={b.id} value={b.id}>
                                {b.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={teacherFilter}
                        onChange={(e) => {
                            setTeacherFilter(e.target.value);
                            handleFilter(batchFilter, e.target.value);
                        }}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                    >
                        <option value="">All Instructors</option>
                        {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                                {t.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Day-by-Day Weekly Timetable */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {DAYS.map((day) => {
                        const daySlots = schedules.filter((s) => s.day_of_week === day);

                        return (
                            <div
                                key={day}
                                className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900"
                            >
                                <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                                    <div className="flex items-center gap-2">
                                        <CalendarDays className="h-4 w-4 text-indigo-600" />
                                        <h2 className="text-sm font-bold capitalize text-gray-900 dark:text-gray-100">
                                            {day}
                                        </h2>
                                    </div>
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                        {daySlots.length} class{daySlots.length === 1 ? '' : 'es'}
                                    </span>
                                </div>

                                <div className="mt-3.5 space-y-3">
                                    {daySlots.length === 0 ? (
                                        <p className="py-4 text-center text-xs text-gray-400">
                                            No classes scheduled
                                        </p>
                                    ) : (
                                        daySlots.map((slot) => (
                                            <div
                                                key={slot.id}
                                                className="rounded-lg border border-gray-100 bg-gray-50/80 p-3.5 dark:border-gray-800 dark:bg-gray-800/50"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                                        <Clock className="h-3.5 w-3.5" />
                                                        {slot.start_time} – {slot.end_time}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(slot)}
                                                        className="rounded p-1 text-gray-400 hover:text-rose-600"
                                                        title="Remove Slot"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <p className="mt-1.5 text-sm font-bold text-gray-900 dark:text-gray-100">
                                                    {slot.subject_name}
                                                </p>
                                                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                                    {slot.batch_name}
                                                </p>

                                                <div className="mt-2.5 flex items-center justify-between border-t border-gray-200/70 pt-2 text-xs text-gray-500 dark:border-gray-700/70">
                                                    <span className="inline-flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        {slot.teacher_name}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 font-medium">
                                                        <MapPin className="h-3 w-3" />
                                                        {slot.room_number}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Add Class Slot Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
                            <h2 className="text-lg font-bold">Schedule Weekly Class Slot</h2>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium">Batch *</label>
                                    <select
                                        required
                                        value={form.data.batch_id}
                                        onChange={(e) => form.setData('batch_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {batches.map((b) => (
                                            <option key={b.id} value={b.id}>
                                                {b.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">Subject *</label>
                                    <select
                                        required
                                        value={form.data.subject_id}
                                        onChange={(e) => form.setData('subject_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {subjects.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium">Instructor *</label>
                                    <select
                                        required
                                        value={form.data.teacher_id}
                                        onChange={(e) => form.setData('teacher_id', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {teachers.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.teacher_id && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {form.errors.teacher_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">Room Number</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Room 301"
                                        value={form.data.room_number}
                                        onChange={(e) =>
                                            form.setData('room_number', e.target.value)
                                        }
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    />
                                    {form.errors.room_number && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {form.errors.room_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium">Day *</label>
                                    <select
                                        value={form.data.day_of_week}
                                        onChange={(e) =>
                                            form.setData('day_of_week', e.target.value)
                                        }
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm capitalize dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        {DAYS.map((d) => (
                                            <option key={d} value={d} className="capitalize">
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">Start Time *</label>
                                    <input
                                        type="time"
                                        required
                                        value={form.data.start_time}
                                        onChange={(e) => form.setData('start_time', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium">End Time *</label>
                                    <input
                                        type="time"
                                        required
                                        value={form.data.end_time}
                                        onChange={(e) => form.setData('end_time', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800"
                                    />
                                    {form.errors.end_time && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {form.errors.end_time}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium dark:border-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Save Class Slot
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}