<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
#[Fillable(['invoice_id', 'fee_structure_id', 'amount', 'description'])]
class InvoiceItem extends Model
{
    //
    protected $casts = [
        'amount' => 'decimal:2',
    ];

    public function invoice()
    {
        return $this->belongsTo(StudentInvoice::class, 'invoice_id');
    }

    public function feeStructure()
    {
        return $this->belongsTo(FeeStructure::class);
    }
}
