import { Apple } from 'lucide-react';
import { SelahLogo } from './SelahLogo';

interface AuthScreenProps {
  onSignUp: () => void;
  onLogin: () => void;
  onSocialAuth: (provider: 'google' | 'apple') => void;
}

export function AuthScreen({ onSignUp, onLogin, onSocialAuth }: AuthScreenProps) {
  return (
    <div className="h-full app-bg flex flex-col p-6">
      <div className="flex-1 flex flex-col items-center justify-center">
        <SelahLogo className="w-56 max-w-[70%] h-auto mb-4" />
        <p className="text-muted-foreground text-center mb-12 max-w-sm">
          Create an account or sign in to start your faith journey
        </p>

        <div className="w-full max-w-sm space-y-3">
          {/* Social Login Options */}
          <button
            onClick={() => onSocialAuth('apple')}
            className="w-full px-6 py-4 bg-card border-2 border-border text-foreground rounded-xl font-medium flex items-center justify-center gap-3 active:opacity-80 transition-opacity"
          >
            <Apple className="w-6 h-6" />
            Continue with Apple
          </button>

          <button
            onClick={() => onSocialAuth('google')}
            className="w-full px-6 py-4 bg-card border-2 border-border text-foreground rounded-xl font-medium flex items-center justify-center gap-3 active:opacity-80 transition-opacity"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 py-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-sm text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Email Options */}
          <button
            onClick={onSignUp}
            className="w-full px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium active:opacity-90 transition-opacity"
          >
            Create Account
          </button>

          <button
            onClick={onLogin}
            className="w-full px-6 py-4 bg-secondary text-foreground rounded-xl font-medium active:opacity-80 transition-opacity"
          >
            Sign In
          </button>
        </div>
      </div>

      <p className="text-xs text-center text-muted-foreground mt-8">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
}
