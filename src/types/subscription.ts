export type SubscriptionBillingCycle = 'mensile' | 'annuale';

export type SubscriptionPaymentMethod =
  | 'Stripe'
  | 'Bonifico'
  | 'PayPal'
  | 'Addebito Diretto (RID/SEPA)'
  | 'Carta'
  | 'Altro';

export type SubscriptionStatus =
  | 'Attivo'
  | 'In Rinnovo'
  | 'In Sospeso'
  | 'Cancellato';

export interface SubscriptionItem {
  id: string;
  clientName: string;
  businessName: string;
  email: string;
  phone?: string;
  domain?: string;
  plan: string;
  billingCycle: SubscriptionBillingCycle;
  amount: number;
  startDate: string;
  renewalDate: string;
  paymentMethod: SubscriptionPaymentMethod;
  status: SubscriptionStatus;
  autoRenew: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const SUBSCRIPTION_PLANS_SUGGESTIONS = [
  'Vetrina Smart (59,99€/mese)',
  'Vetrina Pro (79,99€/mese)',
  'E-Commerce (109,99€/mese)',
  'Vetrina Smart Annuale (49,99€/mese - 599,88€/anno)',
  'Vetrina Pro Annuale (69,99€/mese - 839,88€/anno)',
  'E-Commerce Annuale (99,99€/mese - 1.199,88€/anno)',
  'Manutenzione & Hosting Cloud (29,99€/mese)',
  'Assistenza & SEO Prioritaria (49,99€/mese)',
  'Personalizzato',
];

export const PAYMENT_METHODS: SubscriptionPaymentMethod[] = [
  'Bonifico',
  'Stripe',
  'PayPal',
  'Addebito Diretto (RID/SEPA)',
  'Carta',
  'Altro',
];

export const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  'Attivo',
  'In Rinnovo',
  'In Sospeso',
  'Cancellato',
];

export interface SubscriptionMetrics {
  totalCount: number;
  activeCount: number;
  renewingCount: number;
  suspendedCount: number;
  cancelledCount: number;
  expiringIn30DaysCount: number;
  mrr: number;
  arr: number;
}

/**
 * Calculates key subscription metrics (MRR, ARR, active, etc.)
 */
export function calculateSubscriptionMetrics(items: SubscriptionItem[]): SubscriptionMetrics {
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  let activeCount = 0;
  let renewingCount = 0;
  let suspendedCount = 0;
  let cancelledCount = 0;
  let expiringIn30DaysCount = 0;
  let mrr = 0;

  for (const item of items) {
    const monthlyAmount =
      item.billingCycle === 'annuale' ? Number(item.amount) / 12 : Number(item.amount);

    if (item.status === 'Attivo') {
      activeCount++;
      mrr += monthlyAmount;
    } else if (item.status === 'In Rinnovo') {
      renewingCount++;
      mrr += monthlyAmount;
    } else if (item.status === 'In Sospeso') {
      suspendedCount++;
    } else if (item.status === 'Cancellato') {
      cancelledCount++;
    }

    if (item.renewalDate && (item.status === 'Attivo' || item.status === 'In Rinnovo')) {
      const renDate = new Date(item.renewalDate);
      if (renDate >= now && renDate <= thirtyDaysLater) {
        expiringIn30DaysCount++;
      }
    }
  }

  return {
    totalCount: items.length,
    activeCount,
    renewingCount,
    suspendedCount,
    cancelledCount,
    expiringIn30DaysCount,
    mrr: Math.round(mrr * 100) / 100,
    arr: Math.round(mrr * 12 * 100) / 100,
  };
}
