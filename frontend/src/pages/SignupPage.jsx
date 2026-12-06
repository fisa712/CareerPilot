import React, { useState } from 'react';
import { Input } from '../components/Input.jsx';
import { Button } from '../components/Button.jsx';
import { Badge } from '../components/Badge.jsx';
import logoIcon from '../assets/careerpilot-icon.png';
import {
  Sparkles,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileCheck,
  Bot,
  Zap,
} from 'lucide-react';

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export const SignupPage = ({
  onNavigateToLogin,
  onSubmit,
  onGoogleRegister,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Password strength checks
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password && confirmPassword ? password === confirmPassword : true;

  const strengthScore = [hasMinLength, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const strengthColors = ['bg-rose-500', 'bg-rose-400', 'bg-amber-400', 'bg-emerald-400', 'bg-emerald-500'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMessage('Please provide your first and last name.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (strengthScore < 2) {
      setErrorMessage('Please choose a stronger password (minimum 8 characters).');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setErrorMessage('Please accept the Terms of Service to continue.');
      return;
    }

    setIsLoading(true);

    try {
      if (onSubmit) {
        await onSubmit({
          firstName,
          lastName,
          email,
          password,
        });
      } else {
        await new Promise((res) => setTimeout(res, 600));
        alert(`Account created for: ${firstName} ${lastName} (${email})\n(Connect your Python backend endpoint here)`);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleClick = () => {
    if (onGoogleRegister) {
      onGoogleRegister();
    } else {
      alert('Google Sign-In SSO clicked. Configure your Google OAuth2 / OIDC flow here.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Glow Accents */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Column: Platform Journey and Value Props */}
        <div className="lg:col-span-5 space-y-6 lg:pr-4">
          <div className="flex items-center gap-3">
            <img
              src={logoIcon}
              alt="CareerPilot Icon"
              className="h-12 w-auto object-contain drop-shadow-md"
            />
            <Badge variant="violet" size="md">
              <Sparkles className="w-3.5 h-3.5" />
              Get Started with CareerPilot
            </Badge>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Create your profile.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400">
                Tailor your resume.
              </span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign up to start organizing your experience, matching target job roles,
              and generating recruiter-ready resumes.
            </p>
          </div>

          {/* 3 Step Interactive Workflow Preview */}
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0 text-violet-400 text-xs font-bold">
                1
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-violet-400" />
                  Profile Discovery
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Capture your work experience, projects, skills, and certifications.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400 text-xs font-bold">
                2
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  ATS Optimization
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Match keywords and skills to match specific job descriptions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 text-xs font-bold">
                3
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Generate & Export
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Export polished PDF and Markdown tailored resumes.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sign Up Form */}
        <div className="lg:col-span-7">
          <div className="bg-slate-950/80 border border-slate-800/80 backdrop-blur-xl rounded-2xl shadow-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <img
                src={logoIcon}
                alt="Logo"
                className="h-10 w-10 object-contain"
              />
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Create your account</h2>
                <p className="text-xs text-slate-400">
                  Create your CareerPilot account to get started.
                </p>
              </div>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            {/* Google Sign-In SSO Button */}
            <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={handleGoogleClick}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 shadow-lg shadow-black/20 transition-all duration-200 active:scale-[0.99] cursor-pointer"
              >
                <GoogleIcon />
                <span>Sign up with Google</span>
              </button>

              <div className="relative flex items-center justify-center py-2">
                <div className="border-t border-slate-800 w-full" />
                <span className="bg-slate-950 px-3 text-[11px] uppercase tracking-wider text-slate-500 shrink-0 font-medium">
                  or register with email
                </span>
                <div className="border-t border-slate-800 w-full" />
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  type="text"
                  placeholder="e.g. Asif"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  icon={<User className="w-4 h-4" />}
                  required
                />
                <Input
                  label="Last Name"
                  type="text"
                  placeholder="e.g. Khan"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  icon={<User className="w-4 h-4" />}
                  required
                />
              </div>

              <Input
                label="Email Address"
                type="email"
                placeholder="asif@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="w-4 h-4" />}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-200 p-1 cursor-pointer transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    }
                    required
                  />

                  {/* Password Strength Meter */}
                  {password && (
                    <div className="space-y-1 pt-1">
                      <div className="flex h-1.5 w-full bg-slate-800 rounded-full overflow-hidden gap-1">
                        {[0, 1, 2, 3].map((index) => (
                          <div
                            key={index}
                            className={`h-full flex-1 transition-all duration-300 ${
                              index < strengthScore ? strengthColors[strengthScore] : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Strength: {strengthLabels[strengthScore]}</span>
                        <span className={passwordsMatch ? 'text-emerald-400' : 'text-rose-400'}>
                          {confirmPassword ? (passwordsMatch ? 'Passwords match' : 'Mismatch') : ''}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <Input
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  error={!passwordsMatch ? 'Passwords do not match' : undefined}
                  required
                />
              </div>

              {/* Password Checklist */}
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-900/50 border border-slate-800/60 text-[11px] text-slate-400">
                <span className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-400' : ''}`}>
                  {hasMinLength ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  At least 8 characters
                </span>
                <span className={`flex items-center gap-1.5 ${hasUpper ? 'text-emerald-400' : ''}`}>
                  {hasUpper ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  Uppercase letter
                </span>
                <span className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-400' : ''}`}>
                  {hasNumber ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  Number
                </span>
                <span className={`flex items-center gap-1.5 ${hasSpecial ? 'text-emerald-400' : ''}`}>
                  {hasSpecial ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  Special character
                </span>
              </div>

              {/* Terms Agreement */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 bg-slate-900 text-violet-600 focus:ring-violet-500 focus:ring-offset-slate-950 cursor-pointer"
                  />
                  <span>
                    I agree to the{' '}
                    <span className="text-violet-400 hover:underline">Terms of Service</span> and{' '}
                    <span className="text-violet-400 hover:underline">Privacy Policy</span>.
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full mt-2"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Create Account
              </Button>
            </form>

            {/* Back to Login Link */}
            <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="text-violet-400 hover:text-violet-300 font-semibold ml-1 cursor-pointer hover:underline"
              >
                Sign in here
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
