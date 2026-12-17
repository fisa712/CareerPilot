import React, { useState } from 'react';
import { Button } from '../components/Button.jsx';
import { Badge } from '../components/Badge.jsx';
import { StripeCheckoutModal } from '../components/StripeCheckoutModal.jsx';
import {
  Zap,
  Check,
  Sparkles,
  CreditCard,
  ShieldCheck,
  ArrowRight,
  Crown,
  Layers,
} from 'lucide-react';

export const SUBSCRIPTION_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For job seekers getting started with AI resume tailoring.',
    monthlyPrice: 9,
    annualPrice: 7,
    credits: 100,
    popular: false,
    icon: Layers,
    features: [
      '100 AI agent credits per month',
      'ChatGPT-style resume assistant',
      'PDF & DOCX resume parsing',
      'Basic ATS keyword matching',
      'Email & Google SSO access',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Full agentic workflows, approvals, and Google Drive sync.',
    monthlyPrice: 24,
    annualPrice: 19,
    credits: 500,
    popular: true,
    icon: Sparkles,
    features: [
      '500 AI agent credits per month',
      'Everything in Starter',
      'Human-in-the-Loop approval & tone controls',
      'Google Drive auto-upload & folder sync',
      'Deep ATS scoring & bullet rewrites',
    ],
  },
  {
    id: 'max',
    name: 'Career Max',
    tagline: 'High-volume tailoring for active applicants & career coaches.',
    monthlyPrice: 49,
    annualPrice: 39,
    credits: 2000,
    popular: false,
    icon: Crown,
    features: [
      '2,000 AI agent credits per month',
      'Everything in Pro',
      'Unlimited tailored resume versions',
      'Custom cover letter generation',
      'Priority multi-step agent execution',
    ],
  },
];

export const BillingPlansPage = ({
  subscription,
  onActivatePlan,
  onCancelSubscription,
}) => {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [lastPaymentNote, setLastPaymentNote] = useState(null);

  const handlePaymentSuccess = (paymentResult) => {
    onActivatePlan(paymentResult);
    setLastPaymentNote(
      `Subscribed to ${paymentResult.plan.name} (${paymentResult.plan.credits.toLocaleString()} credits added) via card ending in ${paymentResult.paymentMethodLast4}.`
    );
  };

  const creditPercent = subscription?.maxCredits
    ? Math.min(100, Math.round((subscription.credits / subscription.maxCredits) * 100))
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Current Credit Balance Card */}
      <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800/90 backdrop-blur-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Plans & Credits
            </h1>
            {subscription?.isActive ? (
              <Badge variant="emerald" size="sm" pulse>
                {subscription.planName} Plan Active
              </Badge>
            ) : (
              <Badge variant="amber" size="sm">
                Subscription Required
              </Badge>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            {subscription?.isActive
              ? `You have ${subscription.credits.toLocaleString()} of ${subscription.maxCredits.toLocaleString()} credits remaining this cycle.`
              : 'Subscribe to any plan via Stripe to receive credits and unlock CareerPilot AI workflows & Google Drive sync.'}
          </p>
        </div>

        {/* Credits Meter */}
        <div className="w-full md:w-72 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Credit Balance
            </span>
            <span className="font-bold text-white">
              {subscription?.credits?.toLocaleString() || 0}{' '}
              <span className="text-slate-500 font-normal">
                / {subscription?.maxCredits?.toLocaleString() || 0}
              </span>
            </span>
          </div>
          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${creditPercent}%` }}
            />
          </div>
          {subscription?.isActive && (
            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
              <span>Card •••• {subscription.cardLast4 || '4242'}</span>
              <button
                type="button"
                onClick={onCancelSubscription}
                className="text-rose-400 hover:text-rose-300 cursor-pointer hover:underline"
              >
                Cancel plan
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Payment Success Notification */}
      {lastPaymentNote && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{lastPaymentNote}</span>
        </div>
      )}

      {/* Billing Cycle Toggle */}
      <div className="flex flex-col items-center space-y-3 text-center">
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              billingCycle === 'annual'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Annual</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* 3 Subscription Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const IconComponent = plan.icon;
          const displayPrice =
            billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
          const isCurrentPlan =
            subscription?.isActive && subscription?.planId === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all ${
                plan.popular
                  ? 'bg-gradient-to-b from-violet-950/50 via-slate-950 to-slate-950 border-2 border-violet-500/60 shadow-2xl shadow-violet-600/15'
                  : 'bg-slate-950/80 border border-slate-800/90 hover:border-slate-700'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <Badge variant={plan.popular ? 'violet' : 'slate'} size="sm">
                    <Zap className="w-3 h-3 mr-1" />
                    {plan.credits.toLocaleString()} Credits/mo
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">{plan.name}</h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {plan.tagline}
                  </p>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white tracking-tight">
                    ${displayPrice}
                  </span>
                  <span className="text-xs text-slate-400">
                    / month {billingCycle === 'annual' ? '(billed annually)' : ''}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-2 border-t border-slate-800/80">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs text-slate-300"
                    >
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <Button
                  variant={isCurrentPlan ? 'secondary' : plan.popular ? 'primary' : 'outline'}
                  size="lg"
                  className="w-full"
                  onClick={() => setCheckoutPlan(plan)}
                  icon={
                    isCurrentPlan ? (
                      <CreditCard className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )
                  }
                >
                  {isCurrentPlan
                    ? 'Renew / Add Credits'
                    : `Subscribe to ${plan.name}`}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stripe Checkout Modal */}
      <StripeCheckoutModal
        isOpen={!!checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        plan={checkoutPlan}
        billingCycle={billingCycle}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
