import React from 'react';
import { Printer, Download, X, DollarSign, CheckCircle2, Clock, AlertCircle, CreditCard, Sparkles, Send } from 'lucide-react';
import { Invoice, Language } from '../../../types';
import { printInvoice, downloadInvoiceHtml } from '../../../utils/printInvoice';
import { formatCurrency, OFFICIAL_PAYMENT_INFO } from '../../../utils/pricing';

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  language: Language;
  onClose: () => void;
}

export const InvoicePreviewModal: React.FC<InvoicePreviewModalProps> = ({
  invoice,
  language,
  onClose,
}) => {
  if (!invoice) return null;

  const isAr = language === 'ar';

  const handlePrint = () => {
    printInvoice(invoice, language);
  };

  const handleDownload = () => {
    downloadInvoiceHtml(invoice, language);
  };

  const isPaid = invoice.status === 'paid';
  const isPending = invoice.status === 'pending';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        id={`invoice-modal-${invoice.id}`}
        className="bg-white dark:bg-[#12151C] w-full max-w-2xl max-h-[90vh] rounded-3xl border border-slate-200 dark:border-white/10 p-6 md:p-8 shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-white"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Header Actions */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                {isAr ? 'معاينة وطباعة الفاتورة الرقمية' : 'Digital Invoice Preview'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {invoice.invoiceNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/25 transition-all"
              title={isAr ? 'طباعة الفاتورة' : 'Print Invoice'}
            >
              <Printer className="w-4 h-4" />
              <span>{isAr ? 'طباعة الفاتورة' : 'Print'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
              title={isAr ? 'تحميل كملف مستند' : 'Download Invoice'}
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? 'تحميل' : 'Download'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable styled preview box */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6 pe-2">
          {/* Card Meta */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-[#0A0C10] border border-slate-200 dark:border-white/5">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                {isAr ? 'المفوتر إليه:' : 'Billed To:'}
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {invoice.userName || invoice.userEmail}
              </h4>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {invoice.userEmail}
              </p>
            </div>

            <div className="text-start sm:text-end">
              <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">
                {isAr ? 'حالة السداد:' : 'Payment Status:'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  isPaid
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : isPending
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                }`}
              >
                {isPaid ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isPending ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5" />
                )}
                <span>
                  {isPaid
                    ? isAr
                      ? 'مدفوعة ومسددة'
                      : 'PAID'
                    : isPending
                    ? isAr
                      ? 'بانتظار السداد'
                      : 'PENDING'
                    : isAr
                    ? 'ملغية'
                    : 'CANCELLED'}
                </span>
              </span>
            </div>
          </div>

          {/* Dates & Reference */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
              <span className="text-slate-400 block text-[11px] mb-1">
                {isAr ? 'تاريخ الإصدار' : 'Issue Date'}
              </span>
              <span className="font-bold font-mono">
                {new Date(invoice.createdAt || Date.now()).toLocaleDateString(
                  isAr ? 'ar-EG' : 'en-US'
                )}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
              <span className="text-slate-400 block text-[11px] mb-1">
                {isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
              </span>
              <span className="font-bold font-mono">
                {new Date(invoice.dueDate).toLocaleDateString(
                  isAr ? 'ar-EG' : 'en-US'
                )}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
              <span className="text-slate-400 block text-[11px] mb-1">
                {isAr ? 'طريقة الدفع المعتمدة' : 'Payment Method'}
              </span>
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>{invoice.paymentMethod || (isAr ? 'تحويل بنكي / حساب مصرفي' : 'Bank Transfer / Wire')}</span>
              </span>
            </div>
          </div>

          {/* Items Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 font-bold text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="p-3.5 text-start">{isAr ? 'بيان البند والخدمة' : 'Description'}</th>
                  <th className="p-3.5 text-center">{isAr ? 'الكمية' : 'Qty'}</th>
                  <th className="p-3.5 text-end">{isAr ? 'سعر الوحدة' : 'Unit Price'}</th>
                  <th className="p-3.5 text-end">{isAr ? 'الإجمالي' : 'Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-mono">
                {invoice.items && invoice.items.length > 0 ? (
                  invoice.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                      <td className="p-3.5 font-sans font-medium text-slate-900 dark:text-white">
                        {item.description}
                      </td>
                      <td className="p-3.5 text-center text-slate-500">{item.quantity || 1}</td>
                      <td className="p-3.5 text-end text-slate-700 dark:text-slate-300">
                        {formatCurrency(item.unitPrice, invoice.currency || 'EGP', language)}
                      </td>
                      <td className="p-3.5 text-end font-bold text-slate-900 dark:text-white">
                        {formatCurrency(item.total ?? ((item.unitPrice || 0) * (item.quantity || 1)), invoice.currency || 'EGP', language)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="p-3.5 font-sans text-slate-900 dark:text-white">
                      {isAr ? 'خدمات برمجية وتطوير سحابي' : 'Digital Services & Cloud Development'}
                    </td>
                    <td className="p-3.5 text-center text-slate-500">1</td>
                    <td className="p-3.5 text-end text-slate-700 dark:text-slate-300">
                      {formatCurrency(invoice.total, invoice.currency || 'EGP', language)}
                    </td>
                    <td className="p-3.5 text-end font-bold text-slate-900 dark:text-white">
                      {formatCurrency(invoice.total, invoice.currency || 'EGP', language)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Payment Instructions and Invoice Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {/* Payment Details Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-500" />
                  <span>{isAr ? 'بيانات التحويل المعتمدة:' : 'Approved Transfer Details:'}</span>
                </span>
                {invoice.paymentMethod && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    {invoice.paymentMethod}
                  </span>
                )}
              </div>
              <div className="text-[11px] space-y-1.5 text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">⚡ InstaPay:</span>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">mgelhon@instapay</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">📱 {isAr ? 'المحافظ الذكية:' : 'Mobile Wallets:'}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">01096123416</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">💬 {isAr ? 'تأكيد السداد (واتساب):' : 'Confirm via WhatsApp:'}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">+201096123416</span>
                </div>
              </div>
            </div>

            {/* Total Summary */}
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-500/20 space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>{isAr ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
                <span className="font-mono font-bold">
                  {formatCurrency(invoice.subtotal ?? invoice.total, invoice.currency || 'EGP', language)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>{isAr ? 'الضريبة (0%):' : 'Tax (0%):'}</span>
                <span className="font-mono">{formatCurrency(0, invoice.currency || 'EGP', language)}</span>
              </div>
              <div className="pt-2 border-t border-indigo-200 dark:border-indigo-500/30 flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                  {isAr ? 'الإجمالي المستحق:' : 'Total Due:'}
                </span>
                <span className="text-base font-bold font-mono text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(invoice.total, invoice.currency || 'EGP', language)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-bold block mb-1 text-slate-700 dark:text-slate-300">
                {isAr ? 'ملاحظات الفاتورة:' : 'Notes:'}
              </span>
              <p>{invoice.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
          <p className="text-slate-400 text-[11px]">
            {isAr
              ? 'تم إنشاء هذه الفاتورة رسمياً عبر نظام إدارة الخدمات الرقمية.'
              : 'Official digital service invoice generated via CMS.'}
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 font-bold transition-all"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
