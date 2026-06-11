'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { Briefcase } from 'lucide-react';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  
  const setUser = useAuthStore((state) => state.setUser);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      // Generate OTP (for demo purposes)
      const newOtp = Math.random().toString().slice(2, 8);
      setGeneratedOtp(newOtp);
      setStep('otp');

      // In production, you would send this OTP via email
      alert(`Demo OTP: ${newOtp}\n\n(In production, this would be sent to your email)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (otp !== generatedOtp) {
        throw new Error('Invalid OTP. Please try again');
      }

      // Create user
      const newUser = {
        id: Date.now().toString(),
        email,
        name: email.split('@')[0],
      };

      setUser(newUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep('email');
    setOtp('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-white rounded-lg p-3">
              <Briefcase className="w-8 h-8 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-orange-500">Career Boost</h1>
          </div>
          <p className="text-primary-100 text-lg">Your AI-Powered Career Coach</p>
        </div>

        {/* Auth Form */}
        <div className="bg-white rounded-lg shadow-xl p-8">
          {step === 'email' ? (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
              <p className="text-gray-600 mb-6">Sign in with your email to get started</p>

              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input"
                    disabled={isLoading}
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="btn btn-primary w-full"
                >
                  {isLoading ? 'Sending...' : 'Send OTP'}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  By signing in, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Email</h2>
              <p className="text-gray-600 mb-6">Enter the OTP sent to {email}</p>

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    One-Time Password
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="input text-center text-2xl tracking-widest font-mono"
                    disabled={isLoading}
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || otp.length !== 6}
                  className="btn btn-primary w-full"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Continue'}
                </button>

                <button
                  type="button"
                  onClick={handleBackToEmail}
                  disabled={isLoading}
                  className="btn btn-outline w-full"
                >
                  Back to Email
                </button>
              </form>
            </>
          )}
        </div>

        {/* Demo Info */}
        <div className="mt-6 p-4 bg-primary-900 bg-opacity-50 rounded-lg text-primary-100 text-sm">
          <p className="font-semibold mb-1">📝 Demo Mode</p>
          <p>Use any email to test. OTP will be displayed in an alert.</p>
        </div>
      </div>
    </div>
  );
}
