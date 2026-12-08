<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    //
    public function index(Request $request)
    {
        $batchId = $request->integer('batch_id');
        $teacherId = $request->integer('teacher_id');
        return view('schedules.index');
    }
}
