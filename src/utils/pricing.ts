import { Service, SubscriptionCycle, Language } from '../types';

export interface PaymentMethodOption {
  id: 'instapay' | 'vodafone_cash' | 'bank_transfer' | 'credit_card' | 'cash';
  labelAr: string;
  labelEn: string;
  badgeAr: string;
  badgeEn: string;
  iconType: 'instapay' | 'wallet' | 'bank' | 'card' | 'cash';
  accountName?: string;
  ipa?: string;
  phone?: string;
  bankName?: string;
  accountNumber?: string;
  iban?: string;
  instructionsAr: string;
  instructionsEn: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'instapay',
    labelAr: 'إنستاباي (InstaPay) — تحويل لحظي فوري',
    labelEn: 'InstaPay (Instant Bank Transfer)',
    badgeAr: 'تحويل فوري لحظي ⚡',
    badgeEn: 'Instant Transfer ⚡',
    iconType: 'instapay',
    accountName: 'محمد جمعة (Mohamed Gomaa)',
    ipa: 'mgelhon@instapay',
    phone: '01096123416',
    instructionsAr: 'يمكنك التحويل الفوري بدون أي رسوم عبر تطبيق إنستاباي باستخدام عنوان الدفع (IPA) أو رقم الهاتف المربوط.',
    instructionsEn: 'Instant transfer with zero fees via InstaPay using the IPA address or registered mobile number.',
  },
  {
    id: 'vodafone_cash',
    labelAr: 'المحافظ الإلكترونية (فودافون كاش / اتصالات / أورانج / وي)',
    labelEn: 'Mobile Wallets (Vodafone Cash / Etisalat / Orange / WE)',
    badgeAr: 'محفظة إلكترونية 📱',
    badgeEn: 'Mobile Wallet 📱',
    iconType: 'wallet',
    accountName: 'محمد جمعة',
    phone: '01096123416',
    instructionsAr: 'يرجى التحويل إلى رقم المحفظة 01096123416 (فودافون كاش أو أي محفظة ذكية)، ثم إرسال سكرين شوت إشعار التحويل عبر واتساب.',
    instructionsEn: 'Transfer to mobile wallet 01096123416, then send a screenshot of the confirmation via WhatsApp.',
  },
  {
    id: 'bank_transfer',
    labelAr: 'تحويل بنكي / حساب مصرفي (Bank Wire)',
    labelEn: 'Direct Bank Transfer / Wire',
    badgeAr: 'حساب مصرفي 🏛️',
    badgeEn: 'Bank Account 🏛️',
    iconType: 'bank',
    accountName: 'Mohamed Gomaa',
    bankName: 'البنك الأهلي المصري (NBE) / CIB',
    accountNumber: '1096123416',
    iban: 'EG450000000000000001096123416',
    instructionsAr: 'تحويل مصرفي رسمي مباشر إلى الحساب البنكي المعتمد للمهندس محمد جمعة.',
    instructionsEn: 'Direct bank wire transfer to the official bank account.',
  },
  {
    id: 'credit_card',
    labelAr: 'بطاقة ائتمان / فيزا وماستركارد (Online Card)',
    labelEn: 'Credit / Debit Card (Visa / Mastercard)',
    badgeAr: 'دفع بالبطاقة 💳',
    badgeEn: 'Card Payment 💳',
    iconType: 'card',
    instructionsAr: 'سداد إلكتروني مؤمّن بالبطاقات المصرفية عبر بوابات الدفع الإلكترونية المعتمدة.',
    instructionsEn: 'Secure electronic card payment via approved payment gateways.',
  },
  {
    id: 'cash',
    labelAr: 'دفع نقدي مباشر / عند الاستلام (Cash)',
    labelEn: 'Direct Cash Payment',
    badgeAr: 'دفع نقدي 🤝',
    badgeEn: 'Direct Cash 🤝',
    iconType: 'cash',
    instructionsAr: 'سداد نقدي مباشر أثناء المقابلة الفنية أو استلام مراحل المشروع بمقر العمل.',
    instructionsEn: 'Direct cash payment during milestone delivery or in-person meeting.',
  },
];

export const OFFICIAL_PAYMENT_INFO = {
  instapayIpa: 'mgelhon@instapay',
  instapayPhone: '01096123416',
  walletPhone: '01096123416',
  whatsappPhone: '+201096123416',
  bankName: 'البنك الأهلي المصري (National Bank of Egypt)',
  accountName: 'محمد جمعة (Mohamed Gomaa)',
  iban: 'EG450000000000000001096123416',
};

/**
 * Robust currency formatter for prices ensuring no undefined strings
 */
export function formatCurrency(
  amount: number | string | undefined | null,
  currency: string = 'EGP',
  language: Language = 'ar'
): string {
  const num = typeof amount === 'number' ? amount : Number(amount) || 0;
  const formatted = num.toLocaleString('en-US');
  const isAr = language === 'ar';
  const cleanCurrency = (currency || 'EGP').trim();

  if (cleanCurrency === 'EGP' || cleanCurrency === 'ج.م') {
    return isAr ? `${formatted} ج.م` : `${formatted} EGP`;
  }
  if (cleanCurrency === 'SAR' || cleanCurrency === 'ر.س') {
    return isAr ? `${formatted} ر.س` : `${formatted} SAR`;
  }
  if (cleanCurrency === 'AED' || cleanCurrency === 'د.إ') {
    return isAr ? `${formatted} د.إ` : `${formatted} AED`;
  }
  if (cleanCurrency === '$' || cleanCurrency === 'USD') {
    return `$${formatted}`;
  }
  if (cleanCurrency === '€' || cleanCurrency === 'EUR') {
    return `€${formatted}`;
  }

  return isAr ? `${formatted} ${cleanCurrency}` : `${formatted} ${cleanCurrency}`;
}

/**
 * Safely extracts valid numeric price and currency for any service and subscription plan
 */
export function getServicePricing(
  service?: Service | null,
  cycle: SubscriptionCycle = 'monthly',
  defaultCurrency: string = 'EGP'
): { price: number; currency: string } {
  const fallbackPrices: Record<string, number> = {
    monthly: 1500,
    once: 5500,
    annual: 12000,
    custom: 2000,
  };

  if (!service || !service.pricing) {
    return {
      price: fallbackPrices[cycle] || 1500,
      currency: defaultCurrency || 'EGP',
    };
  }

  const p = service.pricing;
  // If service has explicit currency, use it, otherwise default to EGP (Egyptian Pound)
  let currency = defaultCurrency || 'EGP';
  if (p.currency && p.currency !== '$' && p.currency !== 'USD') {
    currency = p.currency;
  }

  let rawPrice: any = undefined;
  if (cycle === 'monthly') rawPrice = p.monthly;
  else if (cycle === 'annual') rawPrice = p.annual;
  else if (cycle === 'once') rawPrice = p.once;
  else if (cycle === 'custom') rawPrice = p.monthly ? p.monthly * 3 : fallbackPrices.custom;

  // Handle case where pricing might be an object { amount, currency }
  if (typeof rawPrice === 'object' && rawPrice !== null && 'amount' in rawPrice) {
    if (rawPrice.currency) currency = rawPrice.currency;
    rawPrice = (rawPrice as any).amount;
  }

  // If still not a valid positive number, fallback to any available cycle
  if (typeof rawPrice !== 'number' || isNaN(rawPrice) || rawPrice <= 0) {
    if (typeof p.monthly === 'number' && p.monthly > 0) {
      if (cycle === 'annual') rawPrice = Math.round(p.monthly * 10); // 2 months free discount
      else if (cycle === 'once') rawPrice = Math.round(p.monthly * 3.5);
      else rawPrice = p.monthly;
    } else if (typeof p.once === 'number' && p.once > 0) {
      if (cycle === 'monthly') rawPrice = Math.round(p.once / 4);
      else if (cycle === 'annual') rawPrice = Math.round(p.once * 2.5);
      else rawPrice = p.once;
    } else if (typeof p.annual === 'number' && p.annual > 0) {
      if (cycle === 'monthly') rawPrice = Math.round(p.annual / 10);
      else if (cycle === 'once') rawPrice = Math.round(p.annual * 0.4);
      else rawPrice = p.annual;
    } else {
      rawPrice = fallbackPrices[cycle] || 1500;
    }
  }

  return {
    price: Number(rawPrice) || fallbackPrices[cycle] || 1500,
    currency,
  };
}

/**
 * Returns available plans strictly according to the service's configured pricing data.
 * If a service only has once, it returns ['once'].
 * If it has once and monthly, returns ['once', 'monthly'].
 * If it has monthly and annual, returns ['monthly', 'annual'].
 */
export function getServiceAvailablePlans(
  service?: Service | null
): ('monthly' | 'once' | 'annual')[] {
  if (!service || !service.pricing) {
    return ['monthly', 'once', 'annual'];
  }

  const p = service.pricing;
  if (Array.isArray(p.availablePlans) && p.availablePlans.length > 0) {
    return p.availablePlans;
  }

  // Fallback if availablePlans is not explicitly specified: detect non-null/positive values
  const detected: ('monthly' | 'once' | 'annual')[] = [];
  if (p.monthly !== undefined && p.monthly !== null && p.monthly > 0) {
    detected.push('monthly');
  }
  if (p.once !== undefined && p.once !== null && p.once > 0) {
    detected.push('once');
  }
  if (p.annual !== undefined && p.annual !== null && p.annual > 0) {
    detected.push('annual');
  }

  return detected.length > 0 ? detected : ['monthly'];
}

/**
 * Gets the primary/default plan configured for a specific service.
 */
export function getServicePrimaryPlan(
  service?: Service | null
): 'monthly' | 'once' | 'annual' {
  if (!service || !service.pricing) return 'monthly';

  const available = getServiceAvailablePlans(service);
  if (service.pricing.primaryPlan && available.includes(service.pricing.primaryPlan)) {
    return service.pricing.primaryPlan;
  }
  return available[0] || 'monthly';
}

/**
 * Gets custom duration or delivery label for the plan directly from the service pricing data.
 */
export function getPlanDurationLabel(
  service: Service | null | undefined,
  cycle: 'monthly' | 'once' | 'annual',
  language: Language = 'ar'
): string {
  const isAr = language === 'ar';
  if (!service || !service.pricing) {
    return cycle === 'monthly'
      ? (isAr ? 'اشتراك وتجديد شهري' : 'Monthly renewal')
      : cycle === 'annual'
      ? (isAr ? 'اشتراك سنوي شامل الدعم' : 'Annual plan')
      : (isAr ? 'تسليم لمرة واحدة' : 'One-time delivery');
  }

  const p = service.pricing;
  if (cycle === 'once' && p.onceDuration?.[language]) {
    return p.onceDuration[language];
  }
  if (cycle === 'monthly' && p.monthlyDuration?.[language]) {
    return p.monthlyDuration[language];
  }
  if (cycle === 'annual' && p.annualDuration?.[language]) {
    return p.annualDuration[language];
  }

  return cycle === 'monthly'
    ? (isAr ? 'اشتراك شهري مرن' : 'Monthly plan')
    : cycle === 'annual'
    ? (isAr ? 'اشتراك سنوي كامل' : 'Annual plan')
    : (isAr ? 'تنفيذ وتسليم لمرة واحدة' : 'One-time delivery');
}
