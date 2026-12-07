import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { GoogleDrivePage } from './pages/GoogleDrivePage.jsx';
import { BillingPlansPage } from './pages/BillingPlansPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';

const backendUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000')
  .replace(/\/+$/, '');

const pageFromPath = (pathname) => {
  const page = pathname.replace(/\/+$/, '') || '/';
  if (page === '/') return 'root';
  if (page === '/billing') return 'plans';
  return {
    '/home': 'home',
    '/gdrive': 'gdrive',
    '/plans': 'plans',
    '/login': 'login',
    '/signup': 'signup',
  }[page] || 'notFound';
};

const pathFromPage = (page) => `/${page === 'billing' ? 'plans' : page}`;

const getCurrentUser = async () => {
  const response = await fetch(`${backendUrl}/auth/me`, {
    credentials: 'include',
  });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error('Unable to check your sign-in status.');
  }
  return response.json();
};

export const App = () => {
  const [currentPage, setCurrentPage] = useState(() => pageFromPath(window.location.pathname));
  const [authStatus, setAuthStatus] = useState('loading');
  const [authError, setAuthError] = useState('');

  // Frontend-only subscription & credits state (connect to Python Stripe backend later)
  const [subscription, setSubscription] = useState({
    isActive: false,
    planId: null,
    planName: null,
    credits: 0,
    maxCredits: 0,
    cardLast4: null,
  });

  const navigate = useCallback((page, replace = false) => {
    const path = pathFromPage(page);
    if (window.location.pathname !== path) {
      window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    }
    setCurrentPage(page);
  }, []);

  const checkSession = useCallback(async () => {
    setAuthStatus('loading');
    setAuthError('');
    try {
      const currentUser = await getCurrentUser();
      setAuthStatus(currentUser ? 'authenticated' : 'anonymous');
    } catch (error) {
      setAuthError(error.message || 'Unable to check your sign-in status.');
      setAuthStatus('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncSession = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (active) {
          setAuthStatus(currentUser ? 'authenticated' : 'anonymous');
        }
      } catch (error) {
        if (active) {
          setAuthError(error.message || 'Unable to check your sign-in status.');
          setAuthStatus('error');
        }
      }
    };
    const syncPath = () => setCurrentPage(pageFromPath(window.location.pathname));

    syncSession();
    window.addEventListener('popstate', syncPath);
    return () => {
      active = false;
      window.removeEventListener('popstate', syncPath);
    };
  }, []);

  useEffect(() => {
    if (authStatus === 'loading') return;

    if (currentPage === 'root' || currentPage === 'notFound') {
      navigate(authStatus === 'authenticated' ? 'home' : 'login', true);
      return;
    }

    if (currentPage === 'home' || currentPage === 'gdrive') {
      if (authStatus === 'anonymous') navigate('login', true);
      return;
    }

    if (
      authStatus === 'authenticated' &&
      (currentPage === 'login' || currentPage === 'signup')
    ) {
      navigate('home', true);
    }
  }, [authStatus, currentPage, navigate]);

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

  const beginKeycloakAuth = (flow) => {
    const endpoint = flow === 'signup' ? 'register' : 'login';
    window.location.assign(`${backendUrl}/auth/${endpoint}`);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch(`${backendUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Unable to sign out. Please try again.');
      }
      setAuthStatus('anonymous');
      navigate('login', true);
    } catch (error) {
      setAuthError(error.message || 'Unable to sign out. Please try again.');
      setAuthStatus('error');
    }
  };

  const isProtectedPage = currentPage === 'home' || currentPage === 'gdrive';

  const isCheckingProtectedRoute =
    isProtectedPage &&
    authStatus !== 'authenticated' &&
    authStatus !== 'error';

  if (authStatus === 'loading' || isCheckingProtectedRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080c14] text-sm text-slate-300">
        Checking sign-in status…
      </div>
    );
  }

  if (isProtectedPage && authStatus === 'error') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#080c14] px-4 text-center text-slate-100">
        <p>{authError}</p>
        <button
          type="button"
          onClick={checkSession}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080c14] text-slate-100 selection:bg-violet-500/30 selection:text-violet-200">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        subscription={subscription}
        isAuthenticated={authStatus === 'authenticated'}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentPage === 'home' && authStatus === 'authenticated' && (
          <HomePage
            subscription={subscription}
            onConsumeCredits={handleConsumeCredits}
            onNavigateToBilling={() => navigate('plans')}
          />
        )}

        {currentPage === 'gdrive' && authStatus === 'authenticated' && (
          <GoogleDrivePage
            subscription={subscription}
            onConsumeCredits={handleConsumeCredits}
            onNavigateToBilling={() => navigate('plans')}
          />
        )}

        {currentPage === 'plans' && (
          <BillingPlansPage
            subscription={subscription}
            onActivatePlan={handleActivatePlan}
            onCancelSubscription={handleCancelSubscription}
          />
        )}

        {currentPage === 'login' && authStatus !== 'authenticated' && (
          <AuthPage
            mode="login"
            onNavigate={() => navigate('signup')}
            onContinue={() => beginKeycloakAuth('login')}
          />
        )}

        {currentPage === 'signup' && authStatus !== 'authenticated' && (
          <AuthPage
            mode="signup"
            onNavigate={() => navigate('login')}
            onContinue={() => beginKeycloakAuth('signup')}
          />
        )}
      </main>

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
