import { ArrowLeft, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { sendPasswordReset } from '../../lib/auth';

interface LoginScreenProps {
  onBack: () => void;
  onLogin: (email: string, password: string) => void;
}

export function LoginScreen({ onBack, onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error('Please enter your email and password');
      return;
    }

    onLogin(email, password);
  };

  const handleForgotPassword = async () => {
    let target = email.trim();
    if (!target) {
      target = (window.prompt('Enter your email to receive a reset link:') ?? '').trim();
      if (!target) return;
    }
    if (!/^\S+@\S+\.\S+$/.test(target)) {
      toast.error('That email address looks invalid.');
      return;
    }
    setSendingReset(true);
    try {
      await sendPasswordReset(target);
      toast.success(`Reset link sent to ${target}. Check your inbox.`);
    } catch (err: any) {
      const code = err?.code as string | undefined;
      if (code === 'auth/user-not-found') {
        toast.error('No account found with that email.');
      } else if (code === 'auth/invalid-email') {
        toast.error('That email address looks invalid.');
      } else if (code === 'auth/network-request-failed') {
        toast.error('Network error. Check your connection and try again.');
      } else {
        console.error('Password reset failed:', err);
        toast.error(err?.message ?? 'Could not send reset link.');
      }
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="h-full app-bg flex flex-col">
      {/* Header */}
      <header className="px-4 py-3 flex items-center gap-3 border-b border-border">
        <button
          onClick={onBack}
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-lg text-foreground">Sign In</h2>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <p className="text-foreground mb-6">
            Welcome back! Sign in to continue your faith journey
          </p>

          {/* Email */}
          <div className="mb-4">
            <label htmlFor="email" className="block mb-2 text-card-foreground text-sm">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-4">
            <label htmlFor="password" className="block mb-2 text-card-foreground text-sm">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-11 pr-12 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={sendingReset}
            className="text-sm text-primary mb-6 disabled:opacity-60"
          >
            {sendingReset ? 'Sending reset link…' : 'Forgot password?'}
          </button>
        </div>

        <button
          type="submit"
          disabled={!email || !password}
          className="w-full px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed active:opacity-90 transition-opacity"
        >
          Sign In
        </button>

        <p className="text-sm text-center text-muted-foreground">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={onBack}
            className="text-primary font-medium"
          >
            Create one
          </button>
        </p>
      </form>
    </div>
  );
}
