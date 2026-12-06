import React, { useState } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { GoogleDrivePage } from './pages/GoogleDrivePage.jsx';
import { BillingPlansPage } from './pages/BillingPlansPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';

export const App = () => {
  const [currentPage, setCurrentPage] = useState('home');

  // Frontend-only subscription & credits state (connect to Python Stripe backend later)
  const [subscription, setSubscription] = useState({
    isActive: false,
    planId: null,
    planName: null,
    credits: 0,
    maxCredits: 0,
    cardLast4: null,
  });

  const handleActivatePlan = ({ plan, paymentMethodLast4 }) => {
    setSubscription((prev) => ({
      isActive: true,
      planId: plan.id,
      planName: plan.name,
      credits: (prev.credits || 0) + plan.credits,
      maxCredits: Math.max((prev.credits || 0) + plan.credits, plan.credits),
      cardLast4: paymentMethodLast4,
    }));
  };

  const handleCancelSubscription = () => {
    setSubscription({
      isActive: false,
      planId: null,
      planName: null,
      credits: 0,
      maxCredits: 0,
      cardLast4: null,
    });
  };

  const handleConsumeCredits = (amount = 5) => {
    setSubscription((prev) => ({
      ...prev,
      credits: Math.max(0, (prev.credits || 0) - amount),
    }));
  };

  const beginKeycloakAuth = () => {
    const backendUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000')
      .replace(/\/+$/, '');
    window.location.assign(`${backendUrl}/auth/login`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#080c14] text-slate-100 selection:bg-violet-500/30 selection:text-violet-200">
      {/* Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page)}
        subscription={subscription}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            subscription={subscription}
            onConsumeCredits={handleConsumeCredits}
            onNavigateToBilling={() => setCurrentPage('billing')}
          />
        )}

        {currentPage === 'gdrive' && (
          <GoogleDrivePage
            subscription={subscription}
            onConsumeCredits={handleConsumeCredits}
            onNavigateToBilling={() => setCurrentPage('billing')}
          />
        )}

        {currentPage === 'billing' && (
          <BillingPlansPage
            subscription={subscription}
            onActivatePlan={handleActivatePlan}
            onCancelSubscription={handleCancelSubscription}
          />
        )}

        {currentPage === 'login' && (
          <AuthPage
            mode="login"
            onNavigate={() => setCurrentPage('signup')}
            onContinue={beginKeycloakAuth}
          />
        )}

        {currentPage === 'signup' && (
          <AuthPage
            mode="signup"
            onNavigate={() => setCurrentPage('login')}
            onContinue={beginKeycloakAuth}
          />
        )}
      </main>

      {/* Footer (shown on auth/billing/drive pages; hidden on full-height chat home page) */}
      {currentPage !== 'home' && (
        <footer className="border-t border-slate-900 bg-slate-950/80 py-6 px-4 sm:px-6 lg:px-8 mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">CareerPilot</span>
              <span>•</span>
              <span>AI Resume Builder Frontend</span>
            </div>

            <div className="text-[11px] text-slate-500">
              React + Tailwind CSS
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
