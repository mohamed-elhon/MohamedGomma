import { Invoice, Language } from '../types';

export function generateInvoiceHtml(invoice: Invoice, language: Language = 'ar'): string {
  const isAr = language === 'ar';
  const totalAmount = Number(invoice.total ?? invoice.totalAmount ?? invoice.amount ?? 0);
  const subtotal = Number(invoice.subtotal ?? totalAmount);
  const discount = Number(invoice.discount ?? invoice.discountAmount ?? 0);
  const tax = Number(invoice.tax ?? invoice.taxAmount ?? 0);
  
  // Default to EGP unless explicitly something else
  const rawCurrency = (invoice.currency || 'EGP').trim();
  const isEgp = rawCurrency === 'EGP' || rawCurrency === 'ج.م';
  const isUsd = rawCurrency === 'USD' || rawCurrency === '$';
  const isSar = rawCurrency === 'SAR' || rawCurrency === 'ر.س';
  const isAed = rawCurrency === 'AED' || rawCurrency === 'د.إ';

  const formatMoney = (val: any): string => {
    const num = typeof val === 'number' ? val : Number(val) || 0;
    const formatted = num.toLocaleString('en-US');
    if (isEgp) return isAr ? `${formatted} ج.م` : `${formatted} EGP`;
    if (isUsd) return `$${formatted}`;
    if (isSar) return isAr ? `${formatted} ر.س` : `${formatted} SAR`;
    if (isAed) return isAr ? `${formatted} د.إ` : `${formatted} AED`;
    return `${formatted} ${rawCurrency}`;
  };

  const status = invoice.status || 'pending';
  const issueDate = invoice.issuedDate || invoice.issueDate || invoice.createdAt || new Date().toISOString();
  const dueDate = invoice.dueDate || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  const items = invoice.items && invoice.items.length > 0
    ? invoice.items
    : [
        {
          description: invoice.serviceTitle || (isAr ? 'خدمات برمجية وتطوير سحابي' : 'Digital Architecture & Web Services'),
          quantity: 1,
          unitPrice: totalAmount,
          total: totalAmount,
        },
      ];

  const statusLabel = isAr
    ? status === 'paid'
      ? 'مدفوعة بالكامل (PAID)'
      : status === 'pending'
      ? 'بانتظار السداد (PENDING)'
      : 'ملغية (CANCELLED)'
    : status === 'paid'
    ? 'PAID IN FULL'
    : status === 'pending'
    ? 'PENDING PAYMENT'
    : 'CANCELLED';

  const statusBg =
    status === 'paid'
      ? '#ecfdf5'
      : status === 'pending'
      ? '#fffbeb'
      : '#fef2f2';

  const statusColor =
    status === 'paid'
      ? '#059669'
      : status === 'pending'
      ? '#d97706'
      : '#dc2626';

  const statusBorder =
    status === 'paid'
      ? '#a7f3d0'
      : status === 'pending'
      ? '#fde68a'
      : '#fecaca';

  return `<!DOCTYPE html>
<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isAr ? 'فاتورة خدمات رقمية' : 'Digital Invoice'} - ${invoice.invoiceNumber}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: ${isAr ? "'Cairo', 'Plus Jakarta Sans', sans-serif" : "'Plus Jakarta Sans', 'Cairo', sans-serif"};
      background-color: #f8fafc;
      color: #1e293b;
      line-height: 1.6;
      padding: 30px 20px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .invoice-container {
      max-width: 850px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
      padding: 48px;
      position: relative;
      overflow: hidden;
    }
    .invoice-container::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, #4f46e5, #06b6d4, #10b981);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 28px;
      border-bottom: 2px solid #f1f5f9;
      gap: 20px;
    }
    .brand-title {
      font-size: 26px;
      font-weight: 900;
      color: #0f172a;
      letter-spacing: -0.5px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      background: #eef2ff;
      color: #4f46e5;
      border-radius: 8px;
      border: 1px solid #c7d2fe;
    }
    .brand-subtitle {
      font-size: 13px;
      color: #64748b;
      margin-top: 4px;
      font-weight: 600;
    }
    .brand-meta {
      font-size: 12px;
      color: #475569;
      margin-top: 8px;
      line-height: 1.6;
    }
    .invoice-meta-box {
      text-align: ${isAr ? 'left' : 'right'};
    }
    .inv-title {
      font-size: 22px;
      font-weight: 900;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .inv-number {
      font-family: 'JetBrains Mono', monospace;
      font-size: 16px;
      font-weight: 800;
      color: #4f46e5;
      margin-top: 2px;
    }
    .status-badge {
      display: inline-block;
      margin-top: 10px;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 800;
      background: ${statusBg};
      color: ${statusColor};
      border: 1px solid ${statusBorder};
      text-transform: uppercase;
    }
    .party-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      padding: 28px 0;
      border-bottom: 2px solid #f1f5f9;
    }
    .party-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
    }
    .party-label {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      color: #94a3b8;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }
    .party-name {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .party-info {
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
    }
    .date-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #64748b;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #cbd5e1;
    }
    .date-row strong {
      color: #1e293b;
    }
    .table-container {
      margin: 28px 0;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #e2e8f0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: ${isAr ? 'right' : 'left'};
      font-size: 13px;
    }
    thead {
      background: #0f172a;
      color: #ffffff;
    }
    th {
      padding: 14px 18px;
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    th.num, td.num {
      text-align: center;
      width: 60px;
    }
    th.money, td.money {
      text-align: ${isAr ? 'left' : 'right'};
      font-family: 'JetBrains Mono', monospace;
    }
    tbody tr {
      border-bottom: 1px solid #e2e8f0;
    }
    tbody tr:last-child {
      border-bottom: none;
    }
    tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    td {
      padding: 14px 18px;
      color: #334155;
    }
    td.item-name {
      font-weight: 700;
      color: #0f172a;
    }
    .summary-section {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 30px;
      margin-top: 24px;
    }
    .payment-notes {
      flex: 1;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
      font-size: 12px;
      color: #475569;
    }
    .payment-notes-title {
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 6px;
      font-size: 13px;
    }
    .summary-card {
      width: 320px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 18px 20px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03);
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: #64748b;
      margin-bottom: 8px;
    }
    .summary-row.discount {
      color: #059669;
      font-weight: 600;
    }
    .summary-row.total {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 2px solid #cbd5e1;
      font-size: 17px;
      font-weight: 900;
      color: #0f172a;
    }
    .total-val {
      color: #4f46e5;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 900;
    }
    .footer-stamp {
      margin-top: 36px;
      padding-top: 24px;
      border-top: 2px solid #f1f5f9;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #94a3b8;
    }
    .seal-badge {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1px dashed #cbd5e1;
      padding: 8px 14px;
      border-radius: 10px;
      background: #ffffff;
    }
    .seal-icon {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #4f46e5;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 12px;
    }
    .print-actions {
      max-width: 850px;
      margin: 0 auto 20px auto;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }
    .btn-print {
      background: #4f46e5;
      color: #ffffff;
      border: none;
      padding: 10px 20px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background 0.2s;
    }
    .btn-print:hover {
      background: #4338ca;
    }
    .btn-close {
      background: #e2e8f0;
      color: #334155;
      border: none;
      padding: 10px 16px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    @media print {
      body {
        background: #ffffff !important;
        padding: 0 !important;
      }
      .print-actions {
        display: none !important;
      }
      .invoice-container {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        max-width: 100% !important;
      }
      @page {
        margin: 12mm 15mm;
        size: A4 portrait;
      }
    }
  </style>
</head>
<body>
  <div class="print-actions">
    <button class="btn-close" onclick="window.close()">${isAr ? 'إغلاق النافذة' : 'Close'}</button>
    <button class="btn-print" onclick="window.print()">
      🖨️ ${isAr ? 'طباعة الفاتورة أو حفظ كـ PDF' : 'Print Invoice / Save as PDF'}
    </button>
  </div>

  <div class="invoice-container">
    <!-- Header -->
    <div class="header">
      <div>
        <div class="brand-title">
          <span>${isAr ? 'محمد جمعة' : 'Mohamed Gomaa'}</span>
          <span class="brand-badge">${isAr ? 'معتمد' : 'Verified'}</span>
        </div>
        <div class="brand-subtitle">
          ${isAr ? 'مطور ويب ومصمم أنظمة رقمية وحلول سحابية' : 'Full-Stack Developer & Digital Solutions Architect'}
        </div>
        <div class="brand-meta">
          📧 mohamed.elhon@gmail.com | 🌐 https://mohameed-gomaa.web.app<br>
          📍 ${isAr ? 'مصر / الشرق الأوسط - خدمات التطوير البرمجي المباشر' : 'Egypt / Global Remote Engineering'}
        </div>
      </div>

      <div class="invoice-meta-box">
        <div class="inv-title">${isAr ? 'فاتورة خدمات رقمية' : 'Digital Invoice'}</div>
        <div class="inv-number">${invoice.invoiceNumber}</div>
        <div>
          <span class="status-badge">${statusLabel}</span>
        </div>
      </div>
    </div>

    <!-- Client & Issuing Details -->
    <div class="party-grid">
      <div class="party-card">
        <div class="party-label">${isAr ? 'العميل المفوتر إليه:' : 'Billed To Client:'}</div>
        <div class="party-name">${invoice.userName || invoice.userEmail}</div>
        <div class="party-info">
          ${invoice.companyName ? `🏢 ${invoice.companyName}<br>` : ''}
          ✉️ ${invoice.userEmail}<br>
          ${invoice.userPhone ? `📱 ${invoice.userPhone}` : ''}
        </div>
      </div>

      <div class="party-card">
        <div class="party-label">${isAr ? 'بيانات الفاتورة والتواريخ:' : 'Invoice Dates & Terms:'}</div>
        <div class="date-row">
          <span>${isAr ? 'تاريخ الإصدار:' : 'Issue Date:'}</span>
          <strong>${new Date(issueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
        </div>
        <div class="date-row">
          <span>${isAr ? 'تاريخ الاستحقاق:' : 'Due Date:'}</span>
          <strong>${new Date(dueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</strong>
        </div>
        <div class="date-row">
          <span>${isAr ? 'طريقة السداد:' : 'Payment Method:'}</span>
          <strong>${invoice.paymentMethod || (isAr ? 'تحويل بنكي / إلكتروني' : 'Electronic / Wire Transfer')}</strong>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th class="num">#</th>
            <th>${isAr ? 'بيان الخدمة / مخرجات العمل' : 'Item & Description'}</th>
            <th class="num">${isAr ? 'الكمية' : 'Qty'}</th>
            <th class="money">${isAr ? 'سعر الوحدة' : 'Unit Price'}</th>
            <th class="money">${isAr ? 'الإجمالي' : 'Total'}</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (item, idx) => `
            <tr>
              <td class="num">${idx + 1}</td>
              <td class="item-name">
                <div>${item.description}</div>
                ${
                  item.cycle
                    ? `<div style="font-size:11px; color:#64748b; font-weight:normal;">${
                        item.cycle === 'annual'
                          ? isAr
                            ? 'خطة اشتراك سنوي'
                            : 'Annual Subscription'
                          : item.cycle === 'monthly'
                          ? isAr
                            ? 'خطة اشتراك شهري'
                            : 'Monthly Subscription'
                          : isAr
                          ? 'تنفيذ وتسليم لمرة واحدة'
                          : 'One-time Deliverable'
                      }</div>`
                    : ''
                }
              </td>
              <td class="num font-mono">${item.quantity || 1}</td>
              <td class="money font-mono">${formatMoney(item.unitPrice)}</td>
              <td class="money font-mono" style="font-weight:bold; color:#0f172a;">${formatMoney(item.total ?? ((item.unitPrice || 0) * (item.quantity || 1)))}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <!-- Summary -->
    <div class="summary-section">
      <div class="payment-notes">
        <div class="payment-notes-title" style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
          <span>${isAr ? 'بيانات وطريقة التحويل المعتمدة:' : 'Official Payment & Transfer Instructions:'}</span>
          ${invoice.paymentMethod ? `<span style="display:inline-block; padding:3px 8px; border-radius:6px; background:#e0e7ff; color:#3730a3; font-size:11px; font-weight:700;">${invoice.paymentMethod}</span>` : ''}
        </div>
        
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-bottom:10px; font-size:12px; line-height:1.7;">
          <div style="margin-bottom: 6px;">
            <strong style="color:#0f172a;">⚡ ${isAr ? 'إنستاباي (InstaPay):' : 'InstaPay Transfer:'}</strong>
            <span style="font-family:'JetBrains Mono',monospace; color:#4f46e5; font-weight:bold; margin: 0 4px;">mgelhon@instapay</span>
            <span style="color:#64748b; font-size:11px;">(${isAr ? 'أو رقم الهاتف:' : 'or phone:'} <span style="font-family:'JetBrains Mono',monospace; color:#0f172a; font-weight:600;">01096123416</span>)</span>
          </div>
          <div style="margin-bottom: 6px;">
            <strong style="color:#0f172a;">📱 ${isAr ? 'المحافظ الإلكترونية:' : 'Mobile Wallets:'}</strong>
            <span style="font-family:'JetBrains Mono',monospace; color:#0f172a; font-weight:bold; margin: 0 4px;">01096123416</span>
            <span style="color:#64748b; font-size:11px;">(${isAr ? 'فودافون كاش / اتصالات / أورانج / وي' : 'Vodafone Cash / Etisalat / Orange / WE'})</span>
          </div>
          <div>
            <strong style="color:#0f172a;">💬 ${isAr ? 'تأكيد السداد والتفعيل:' : 'Payment Confirmation:'}</strong>
            <span style="color:#475569;">${isAr ? 'يرجى إرسال إشعار التحويل عبر واتساب على' : 'Send receipt via WhatsApp to'} <span style="font-family:'JetBrains Mono',monospace; font-weight:bold; color:#059669;">+201096123416</span></span>
          </div>
        </div>

        <p style="font-size: 11px; color: #64748b; margin-top: 4px;">
          ${
            invoice.notes ||
            (isAr
              ? 'شكراً لتعاملكم مع محمد جمعة. تشمل هذه الفاتورة خدمات التطوير والحلول التقنية المتفق عليها مع الدعم الفني الكامل وضمان استقرار النظام.'
              : 'Thank you for your business. This invoice covers software services with guaranteed delivery and professional support.')
          }
        </p>
      </div>

      <div class="summary-card">
        <div class="summary-row">
          <span>${isAr ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
          <span style="font-family:'JetBrains Mono',monospace;">${formatMoney(subtotal)}</span>
        </div>
        ${
          discount > 0
            ? `<div class="summary-row discount">
                <span>${isAr ? 'الخصم المطبق:' : 'Discount:'}</span>
                <span style="font-family:'JetBrains Mono',monospace;">-${formatMoney(discount)}</span>
              </div>`
            : ''
        }
        ${
          tax > 0
            ? `<div class="summary-row">
                <span>${isAr ? 'الضريبة المضافة:' : 'Tax:'}</span>
                <span style="font-family:'JetBrains Mono',monospace;">+${formatMoney(tax)}</span>
              </div>`
            : ''
        }
        <div class="summary-row total">
          <span>${isAr ? 'الإجمالي المستحق:' : 'Total Due:'}</span>
          <span class="total-val">${formatMoney(totalAmount)}</span>
        </div>
      </div>
    </div>

    <!-- Footer Stamp -->
    <div class="footer-stamp">
      <div class="seal-badge">
        <div class="seal-icon">✓</div>
        <div>
          <strong style="color:#0f172a; display:block;">${isAr ? 'فاتورة إلكترونية معتمدة' : 'Official Verified Digital Invoice'}</strong>
          <span>ID: ${invoice.id || invoice.invoiceNumber} • ${new Date().toLocaleDateString()}</span>
        </div>
      </div>
      <div style="text-align:${isAr ? 'left' : 'right'};">
        <div>© ${new Date().getFullYear()} Mohamed Gomaa - Senior Digital Architect</div>
        <div>Generated securely from Client Portal</div>
      </div>
    </div>
  </div>

  <script>
    // Auto trigger print when loaded
    window.addEventListener('load', () => {
      setTimeout(() => {
        try {
          window.print();
        } catch (e) {
          console.warn('Auto print was blocked, user can click Print button', e);
        }
      }, 400);
    });
  </script>
</body>
</html>`;
}

/**
 * Robust cross-browser and iframe-safe printer
 */
export function printInvoice(invoice: Invoice, language: Language = 'ar'): void {
  const html = generateInvoiceHtml(invoice, language);

  try {
    const printWindow = window.open('', '_blank', 'width=900,height=800,scrollbars=yes');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      return;
    }
  } catch (err) {
    console.warn('window.open was blocked, fallback to hidden iframe', err);
  }

  // Fallback: Invisible iframe printing
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    iframe.contentWindow?.focus();
    setTimeout(() => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 500);
  }
}

/**
 * Standalone HTML file downloader for saving offline
 */
export function downloadInvoiceHtml(invoice: Invoice, language: Language = 'ar'): void {
  const html = generateInvoiceHtml(invoice, language);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Invoice-${invoice.invoiceNumber || 'Official'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
