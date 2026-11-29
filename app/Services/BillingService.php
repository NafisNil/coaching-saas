<?php
namespace App\Services;

use App\Models\Payment;
use App\Models\StudentInvoice;
use Illuminate\Support\Facades\DB;

class BillingService
{
    public function recordPayment(StudentInvoice $invoice, array $paymentData): Payment
    {
        return DB::transaction(function () use ($invoice, $paymentData) {
            $payment = Payment::create([
                'institution_id' => $invoice->institution_id,
                'invoice_id' => $invoice->id,
                'amount' => $paymentData['amount'],
                'currency' => $paymentData['currency'] ?? $invoice->currency,
                'payment_method' => $paymentData['payment_method'],
                'provider_transaction_id' => $paymentData['provider_transaction_id'] ?? null,
                'paid_at' => $paymentData['paid_at'] ?? now(),
                'status' => $paymentData['status'] ?? 'completed',
            ]);

            if ($payment->status === 'completed') {
                $totalPaid = $invoice->payments()
                    ->where('status', 'completed')
                    ->sum('amount');

                $status = match (true) {
                    $totalPaid >= $invoice->total_amount => 'paid',
                    $totalPaid > 0 => 'partially_paid',
                    default => 'unpaid',
                };

                $invoice->update([
                    'paid_amount' => $totalPaid,
                    'status' => $status,
                ]);
            }

            return $payment;
        });
    }
}
