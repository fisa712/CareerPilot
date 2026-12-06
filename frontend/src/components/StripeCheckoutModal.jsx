import React, { useState } from 'react';
import { Button } from './Button.jsx';
import { Input } from './Input.jsx';
import {
  X,
  Lock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Check,
  User,
  Mail,
} from 'lucide-react';

const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
};

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  }
  return digits;
};

export const StripeCheckoutModal = ({
  isOpen,
  onClose,
  plan,
  billingCycle = 'monthly',
  onPaymentSuccess,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [zip, setZip] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  if (!isOpen || !plan) return null;

  const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
  const totalDue = billingCycle === 'annual' ? price * 12 : price;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    const rawCard = cardNumber.replace(/\s/g, '');
    if (!fullName.trim() || !email.trim()) {
      setErrorMessage('Please enter your full name and billing email.');
      return;
    }
    if (rawCard.length < 12) {
      setErrorMessage('Please enter a valid card number.');
      return;
    }
    if (expiry.replace(/\D/g, '').length < 4) {
      setErrorMessage('Please enter a valid expiration date (MM / YY).');
      return;
    }
    if (cvc.trim().length < 3) {
      setErrorMessage('Please enter a valid CVC.');
      return;
    }

    setIsProcessing(true);
    try {
      // Frontend simulation for Stripe Checkout (plug in your Python Stripe backend here)
      await new Promise((res) => setTimeout(res, 900));
      onPaymentSuccess({
        plan,
        billingCycle,
        amountPaid: totalDue,
        paymentMethodLast4: rawCard.slice(-4),
        billingEmail: email.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Column: Plan Order Summary */}
        <div className="md:col-span-5 p-6 bg-slate-900/70 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-400">
              <Sparkles className="w-4 h-4" />
              <span>CareerPilot Subscription</span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">{plan.name} Plan</h3>
              <p className="text-xs text-slate-400 mt-0.5">{plan.tagline}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-400">
                  {billingCycle === 'annual' ? 'Annual billing' : 'Monthly billing'}
                </span>
                <span className="text-xl font-extrabold text-white">
                  ${totalDue}
                  <span className="text-xs font-normal text-slate-400">
                    /{billingCycle === 'annual' ? 'yr' : 'mo'}
                  </span>
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Credits Included</span>
                <span className="font-semibold text-emerald-400">
                  {plan.credits.toLocaleString()} credits / mo
                </span>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-slate-300">
              {plan.features.slice(0, 4).map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-800/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Powered by Stripe • 256-bit SSL encrypted</span>
          </div>
        </div>

        {/* Right Column: Stripe Card Form */}
        <div className="md:col-span-7 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-violet-400" />
              <h4 className="text-sm font-bold text-white">Pay with card</h4>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Cardholder Name"
              type="text"
              placeholder="Asif Khan"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />

            <Input
              label="Billing Email"
              type="email"
              placeholder="asif@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              required
            />

            <Input
              label="Card Number"
              type="text"
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              icon={<CreditCard className="w-4 h-4" />}
              rightElement={
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                  STRIPE
                </span>
              }
              required
            />

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Expiry"
                type="text"
                inputMode="numeric"
                placeholder="MM / YY"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                required
              />
              <Input
                label="CVC"
                type="text"
                inputMode="numeric"
                placeholder="123"
                maxLength={4}
                value={cvc}
                onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                required
              />
              <Input
                label="ZIP"
                type="text"
                placeholder="10001"
                value={zip}
                onChange={(e) => setZip(e.target.value.slice(0, 10))}
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isProcessing}
                className="w-full"
                icon={<Lock className="w-4 h-4" />}
              >
                {isProcessing ? 'Processing Payment...' : `Pay $${totalDue} & Subscribe`}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
