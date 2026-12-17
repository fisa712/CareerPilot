import { ArrowRight, Bot, FileText, Sparkles } from 'lucide-react';

export const AuthPage = ({ mode, onContinue, onNavigate }) => {
  const isSignup = mode === 'signup';

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI Resume Co-Pilot
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {isSignup ? 'Create your profile.' : 'Sign in to CareerPilot.'}
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Build tailored, interview-ready resumes with profile assistance and
              job-specific optimization.
            </p>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
              <Bot className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
              <div>
                <h2 className="text-xs font-semibold text-white">Smart profile assistant</h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Organize your experience, skills, and achievements.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3.5">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
              <div>
                <h2 className="text-xs font-semibold text-white">Tailored resumes</h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Match your resume to your target roles.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/90 p-6 shadow-2xl sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {isSignup
                ? 'Continue to CareerPilot’s secure Keycloak registration.'
                : 'Continue to CareerPilot’s secure Keycloak sign-in.'}
            </p>

            <button
              type="button"
              onClick={onContinue}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:from-violet-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              {isSignup ? 'Continue to create account' : 'Continue to sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-5 border-t border-slate-800 pt-5 text-center text-xs text-slate-400">
              {isSignup ? 'Already have an account?' : 'New to CareerPilot?'}{' '}
              <button
                type="button"
                onClick={onNavigate}
                className="font-semibold text-violet-400 hover:text-violet-300 hover:underline"
              >
                {isSignup ? 'Sign in' : 'Create an account'}
              </button>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
