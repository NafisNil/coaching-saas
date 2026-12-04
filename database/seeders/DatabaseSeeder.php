<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Branch;
use App\Models\Institution;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // 1. Seed Roles
        $roles = ['admin', 'teacher', 'student', 'parent'];
        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role]);
        }

        // 2. Seed Institution & Branch
        $institution = Institution::create([
            'uuid' => (string) Str::uuid(),
            'name' => 'Default Institution',
            'slug' => Str::slug('Default Institution'),
            'default_currency' => 'USD',
            'is_active' => true
        ]);

        $branch = Branch::create([
            'name' => 'Main Branch',
            'phone' => '1234567890',
            'code' => 'MAIN',
            'address' => '123 Main St',
            'institution_id' => $institution->id,
            'is_main' => true
        ]);

        // 3. Seed Admin User
        $admin = User::create([
            'first_name' => 'Admin User',
            'last_name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'user_type' => 'admin',
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
        ]);
        $admin->assignRole('admin');

        // 4. Seed Teacher User & Profile
        $teacherUser = User::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'first_name' => 'Teacher User',
            'last_name' => 'Teacher',
            'email' => 'teacher@example.com',
            'password' => Hash::make('password'),
            'user_type' => 'teacher',
        ]);
        $teacherUser->assignRole('teacher');

        $teacherUser->teacher()->create([
            'institution_id' => $institution->id, // Pass institution_id explicitly
            'designation' => 'Physics Teacher',
            'employment_type' => 'full_time'
        ]);

        // 5. Seed Student User & Profile
        $studentUser = User::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'first_name' => 'Student User',
            'last_name' => 'Student',
            'email' => 'student@example.com',
            'password' => Hash::make('password'),
            'user_type' => 'student',
        ]);
        $studentUser->assignRole('student');

        $student = $studentUser->student()->create([
            'institution_id' => $institution->id, // Pass institution_id explicitly
            'branch_id' => $branch->id,
            'student_code' => 'STU001',            // Updated to student_code matching migration
            'risk_level' => 'normal'
        ]);

        // 6. Seed Parent User & Profile
        $parentUser = User::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'first_name' => 'Parent User',
            'last_name' => 'Parent',
            'email' => 'parent@example.com',
            'password' => Hash::make('password'),
            'user_type' => 'parent',
        ]);
        $parentUser->assignRole('parent');

        $parent = $parentUser->parent()->create([
            'institution_id' => $institution->id, // Pass institution_id explicitly
            'occupation' => 'Engineer'
        ]);

        // 7. Attach Student to Parent
        $parent->students()->attach($student->id, [
            'relationship_type' => 'father',
            'is_primary_contact' => true
        ]);


        $academicYear = \App\Models\AcademicYear::create([
            'institution_id' => $institution->id,
            'name' => '2026 Academic Session',
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'is_current' => true,
        ]);

        // 2. Create Course & Subject
        $course = \App\Models\Course::create([
            'institution_id' => $institution->id,
            'name' => 'HSC Science',
            'code' => 'HSC-SCI',
        ]);

        $subject = $course->subjects()->create([
            'institution_id' => $institution->id,
            'name' => 'Physics 1st Paper',
            'code' => 'PHY-101',
        ]);

        // 3. Create Batch & Enroll Student
        $batch = \App\Models\Batch::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'academic_year_id' => $academicYear->id,
            'course_id' => $course->id,
            'name' => 'Physics Batch A',
            'max_capacity' => 30,
            'status' => 'active',
        ]);

        $batch->students()->attach($student->id, ['status' => 'active']);

        // 4. Create Schedule
        $batch->schedules()->create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'subject_id' => $subject->id,
            'teacher_id' => $teacherUser->teacher->id,
            'room_number' => 'Room 101',
            'day_of_week' => 'saturday',
            'start_time' => '18:00:00',
            'end_time' => '19:30:00',
        ]);



        $dates = ['2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24'];
        foreach ($dates as $index => $date) {
            \App\Models\Attendance::create([
                'institution_id' => $institution->id,
                'batch_id' => $batch->id,
                'student_id' => $student->id,
                'date' => $date,
                'status' => $index >= 2 ? 'absent' : 'present', // Flag last 3 as absent
                'marked_by' => $teacherUser->id,
                'method' => 'manual',
            ]);
        }

        $riskService = new \App\Services\StudentRiskService();
        $riskService->evaluateStudentRisk($student);

        $topic = \App\Models\Topic::create([
            'institution_id' => $institution->id,
            'subject_id' => $subject->id,
            'title' => "Mechanics & Newton's Laws",
        ]);

        // 2. Add Question to Question Bank
        $question = \App\Models\Question::create([
            'institution_id' => $institution->id,
            'subject_id' => $subject->id,
            'topic_id' => $topic->id,
            'type' => 'mcq',
            'question_text' => 'What is the SI unit of force?',
            'options' => ['Joule', 'Newton', 'Pascal', 'Watt'],
            'correct_answer' => 'Newton',
            'marks' => 1.00,
            'difficulty' => 'easy',
            'board_name' => 'Dhaka Board',
            'board_year' => 2023,
        ]);

        // 3. Create Exam & Link Question
        $exam = \App\Models\Exam::create([
            'institution_id' => $institution->id,
            'batch_id' => $batch->id,
            'subject_id' => $subject->id,
            'title' => 'Physics Mid-Term Assessment',
            'total_marks' => 20.00,
            'duration_minutes' => 30,
            'exam_date' => now()->addDays(2),
            'type' => 'online',
            'status' => 'published',
        ]);

        $exam->questions()->attach($question->id, ['marks_assigned' => 1.00]);

        // 4. Record Sample Exam Result
        $examResult = \App\Models\ExamResult::create([
            'institution_id' => $institution->id,
            'exam_id' => $exam->id,
            'student_id' => $student->id,
            'marks_obtained' => 16.00,
            'percentage' => 80.00,
            'grade' => 'A+',
            'rank' => 1,
        ]);

        // 5. Update Topic Analytic
        $gapService = new \App\Services\LearningGapService();
        $gapService->recordTopicPerformance($student, $topic, true);

        $feeStructure = \App\Models\FeeStructure::create([
            'institution_id' => $institution->id,
            'course_id' => $course->id,
            'batch_id' => $batch->id,
            'name' => 'Monthly Tuition Fee',
            'amount' => 2500.00,
            'currency' => $institution->default_currency,
            'due_frequency' => 'monthly',
        ]);

        // 2. Generate Student Invoice
        $invoice = \App\Models\StudentInvoice::create([
            'institution_id' => $institution->id,
            'student_id' => $student->id,
            'invoice_number' => 'INV-2026-0001',
            'total_amount' => 2500.00,
            'paid_amount' => 0.00,
            'currency' => $institution->default_currency,
            'due_date' => now()->addDays(7),
            'status' => 'unpaid',
        ]);

        $invoice->items()->create([
            'fee_structure_id' => $feeStructure->id,
            'description' => 'Monthly Tuition Fee - Current Cycle',
            'amount' => 2500.00,
        ]);

        // 3. Record Partial Payment via BillingService
        $billingService = new \App\Services\BillingService();
        $billingService->recordPayment($invoice, [
            'amount' => 1500.00,
            'payment_method' => 'bkash',
            'provider_transaction_id' => 'TRX987654321',
        ]);

        // 4. Record Branch Expense
        \App\Models\Expense::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'category' => 'Office Rent',
            'amount' => 15000.00,
            'currency' => $institution->default_currency,
            'expense_date' => now(),
            'description' => 'Monthly branch facility rent',
            'created_by' => $admin->id,
        ]);

        $homework = \App\Models\Homework::create([
            'institution_id' => $institution->id,
            'batch_id' => $batch->id,
            'subject_id' => $subject->id,
            'teacher_id' => $teacherUser->teacher->id,
            'title' => "Newton's Laws Worksheet #1",
            'description' => 'Solve questions 1 to 10 from Chapter 3.',
            'due_date' => now()->addDays(3),
            'total_points' => 10.00,
        ]);

        \App\Models\HomeworkSubmission::create([
            'institution_id' => $institution->id,
            'homework_id' => $homework->id,
            'student_id' => $student->id,
            'submission_text' => 'Completed all 10 problems.',
            'points_awarded' => 9.00,
            'feedback' => 'Well structured derivations.',
            'status' => 'graded',
        ]);

        // 2. Create CRM Lead & Online Admission Application
        \App\Models\Lead::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'interested_course_id' => $course->id,
            'name' => 'Nafisa Islam',
            'phone' => '01700000001',
            'source' => 'facebook',
            'status' => 'trial',
            'assigned_to' => $admin->id,
        ]);

        \App\Models\AdmissionApplication::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'application_number' => 'APP-2026-0001',
            'student_name' => 'Karim Chowdhury',
            'student_phone' => '01700000002',
            'guardian_name' => 'Mahmud Chowdhury',
            'guardian_phone' => '01800000002',
            'desired_course_id' => $course->id,
            'desired_batch_id' => $batch->id,
            'status' => 'pending',
        ]);

        // 3. Create Announcement & Queue Automated Parent Alert
        \App\Models\Announcement::create([
            'institution_id' => $institution->id,
            'branch_id' => $branch->id,
            'title' => 'Friday Extra Revision Class',
            'content' => 'Physics Batch A will have a special revision class on Mechanics this Friday at 4:00 PM.',
            'target_type' => 'batch',
            'target_id' => $batch->id,
            'created_by' => $admin->id,
        ]);

        $alertService = new \App\Services\ParentAlertService();
        $alertService->notifyPrimaryGuardian(
            $student,
            'absent_alert',
            "Alert: {$studentUser->first_name} has missed recent Physics classes. Please contact the centre.",
            'sms'
        );
    }
}