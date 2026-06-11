/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { useAuth } from '../../lib/auth';

type AuthView = 'signIn' | 'signUp' | 'resetPassword';

export default function LoginScreen() {
  const { signInWithPassword, signUp, sendPasswordResetEmail, signInWithGoogle } = useAuth();
  const [authView, setAuthView] = useState<AuthView>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (authView === 'signIn') {
        await signInWithPassword(email, password);
      } else if (authView === 'signUp') {
        await signUp(email, password);
        setMessage('Account created! You are now signed in.');
      } else if (authView === 'resetPassword') {
        await sendPasswordResetEmail(email);
        setMessage('Check your email for a password reset link.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const switchView = (view: AuthView) => {
    setAuthView(view);
    setEmail('');
    setPassword('');
    setError('');
    setMessage('');
  };

  const renderFormContent = () => {
    switch (authView) {
      case 'signUp':
        return {
          title: 'Create an Account',
          buttonText: 'Sign Up',
          content: (
            <>
              <p className="auth-instruction">Enter your email and a password to create an account.</p>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading}
              />
            </>
          ),
          footer: (
            <p className="auth-view-switch">
              Already have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); switchView('signIn'); }}>
                Sign In
              </a>
            </p>
          ),
        };
      case 'resetPassword':
        return {
          title: 'Reset Password',
          buttonText: 'Send Reset Link',
          content: (
            <>
              <p className="auth-instruction">Enter your email and we'll send you a link to reset your password.</p>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || !!message}
              />
            </>
          ),
          footer: (
            <p className="auth-view-switch">
              Remembered your password?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); switchView('signIn'); }}>
                Back to Sign In
              </a>
            </p>
          ),
        };
      case 'signIn':
      default:
        return {
          title: 'Welcome Back',
          buttonText: 'Sign In',
          content: (
            <>
              <p className="auth-instruction">Please sign in to continue.</p>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
            </>
          ),
          footer: (
            <>
              <p className="auth-view-switch">
                <a href="#" onClick={(e) => { e.preventDefault(); switchView('resetPassword'); }}>
                  Forgot your password?
                </a>
              </p>
              <p className="auth-view-switch">
                Don't have an account?{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); switchView('signUp'); }}>
                  Sign Up
                </a>
              </p>
            </>
          ),
        };
    }
  };

  const { title, buttonText, content, footer } = renderFormContent();

  return (
    <div className="login-screen-overlay">
      <div className="login-form-container">
        <h3>{title}</h3>
        
        {authView === 'signIn' && (
          <button 
            type="button" 
            className="google-auth-btn" 
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>
        )}

        {authView === 'signIn' && <div className="auth-divider"><span>or</span></div>}

        <form onSubmit={handleAuthAction} noValidate>
          {content}
          <button type="submit" disabled={loading || !!message}>
            {loading ? 'Processing...' : buttonText}
          </button>
        </form>
        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}
        <div className="auth-footer">
          {footer}
        </div>
      </div>
    </div>
  );
}
