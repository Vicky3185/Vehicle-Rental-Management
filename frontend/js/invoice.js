/* ==========================================================================
   PDF Invoice Generator & Viewer Controller
   ========================================================================== */

async function triggerInvoiceDownload(bookingId) {
  try {
    const data = await APIClient.get(`/invoices/${bookingId}`);
    const inv = data.invoice;

    openInvoicePreviewModal(inv);
  } catch (err) {
    showToast(`Failed to load invoice: ${err.message}`, 'error');
  }
}

function openInvoicePreviewModal(inv) {
  const modal = document.getElementById('invoice-modal');
  const body = document.getElementById('invoice-modal-body');

  body.innerHTML = `
    <div id="invoice-printable-area" style="background:#fff; color:#000; padding:30px; border-radius:8px; font-family:sans-serif;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e5b842; padding-bottom:15px; margin-bottom:20px;">
        <div>
          <h2 style="color:#0b0f19; margin:0;">DriveIndia Rentals</h2>
          <p style="font-size:0.8rem; color:#666; margin:2px 0 0;">${inv.companyDetails.address}</p>
          <p style="font-size:0.8rem; color:#666; margin:0;">GSTIN: ${inv.companyDetails.gstin} | Phone: ${inv.companyDetails.phone}</p>
        </div>
        <div style="text-align:right;">
          <h3 style="color:#e5b842; margin:0;">TAX INVOICE</h3>
          <p style="font-weight:bold; font-size:0.9rem; margin:3px 0 0;">${inv.invoiceNo}</p>
          <p style="font-size:0.8rem; color:#666; margin:0;">Date: ${inv.issueDate}</p>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:20px; font-size:0.85rem;">
        <div>
          <strong style="color:#333;">BILLED TO:</strong><br>
          <strong>${inv.customerDetails.name}</strong><br>
          ${inv.customerDetails.phone}<br>
          ${inv.customerDetails.email}<br>
          ${inv.customerDetails.address}
        </div>
        <div>
          <strong style="color:#333;">BOOKING DETAILS:</strong><br>
          Booking ID: <strong>${inv.bookingDetails.bookingNo}</strong><br>
          Vehicle: <strong>${inv.bookingDetails.vehicleName}</strong> (${inv.bookingDetails.registrationNumber})<br>
          Pickup: ${inv.bookingDetails.pickupDate} (${inv.bookingDetails.pickupTime})<br>
          Return: ${inv.bookingDetails.returnDate} (${inv.bookingDetails.returnTime})
        </div>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:0.85rem;">
        <thead>
          <tr style="background:#f1f5f9; text-align:left;">
            <th style="padding:10px; border-bottom:1px solid #ddd;">Description</th>
            <th style="padding:10px; border-bottom:1px solid #ddd;">Days</th>
            <th style="padding:10px; border-bottom:1px solid #ddd;">Daily Rate</th>
            <th style="padding:10px; border-bottom:1px solid #ddd; text-align:right;">Total Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:10px; border-bottom:1px solid #eee;">Vehicle Rental Charge (${inv.bookingDetails.vehicleName})</td>
            <td style="padding:10px; border-bottom:1px solid #eee;">${inv.bookingDetails.totalDays}</td>
            <td style="padding:10px; border-bottom:1px solid #eee;">₹${inv.bookingDetails.pricePerDay.toLocaleString('en-IN')}</td>
            <td style="padding:10px; border-bottom:1px solid #eee; text-align:right;">₹${inv.pricing.subTotal.toLocaleString('en-IN')}</td>
          </tr>
          ${inv.pricing.lateCharge > 0 ? `
            <tr>
              <td style="padding:10px; border-bottom:1px solid #eee; color:#f43f5e;">Overdue Late Fine Charge</td>
              <td style="padding:10px; border-bottom:1px solid #eee;">-</td>
              <td style="padding:10px; border-bottom:1px solid #eee;">-</td>
              <td style="padding:10px; border-bottom:1px solid #eee; text-align:right; color:#f43f5e;">₹${inv.pricing.lateCharge.toLocaleString('en-IN')}</td>
            </tr>
          ` : ''}
          <tr>
            <td colspan="3" style="padding:10px; text-align:right; font-weight:bold;">GST (18% Included):</td>
            <td style="padding:10px; text-align:right;">₹${inv.pricing.gstTax.toLocaleString('en-IN')}</td>
          </tr>
          <tr style="font-size:1.1rem; font-weight:bold; background:#fef9c3;">
            <td colspan="3" style="padding:12px; text-align:right; color:#b45309;">Grand Total Paid:</td>
            <td style="padding:12px; text-align:right; color:#b45309;">₹${inv.pricing.grandTotal.toLocaleString('en-IN')}</td>
          </tr>
        </tbody>
      </table>

      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #ddd; padding-top:15px; font-size:0.75rem; color:#666;">
        <div>
          Status: <span style="background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px; font-weight:bold;">${inv.pricing.paymentStatus}</span>
        </div>
        <div style="text-align:right;">
          <p style="margin:0;">DriveIndia Official Digital Stamp</p>
          <small>Thank you for choosing DriveIndia!</small>
        </div>
      </div>
    </div>

    <div style="display:flex; gap:15px; margin-top:20px;">
      <button onclick="downloadInvoicePDF()" class="btn btn-primary" style="flex:1;">
        <i class="fas fa-file-pdf"></i> Download Official PDF Invoice
      </button>
      <button onclick="closeModal('invoice-modal')" class="btn btn-secondary">Close</button>
    </div>
  `;

  modal.classList.add('active');
}

function downloadInvoicePDF() {
  const element = document.getElementById('invoice-printable-area');
  if (!element) return;

  if (typeof html2pdf !== 'undefined') {
    const opt = {
      margin: 0.5,
      filename: `DriveIndia_Invoice_${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
  } else {
    // Print window fallback
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`<html><head><title>Print Invoice</title></head><body>${element.innerHTML}</body></html>`);
    printWindow.document.close();
    printWindow.print();
  }
}

window.triggerInvoiceDownload = triggerInvoiceDownload;
window.openInvoicePreviewModal = openInvoicePreviewModal;
window.downloadInvoicePDF = downloadInvoicePDF;
