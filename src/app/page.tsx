'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import AuthPage from '@/components/auth/auth-page';
import HomePage from '@/components/home/home-page';

export default function Page() {
  const user = useAuthStore((state) => state.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-900 flex items-center justify-center">
        <div className="text-white text-2xl font-semibold">Loading...</div>
      </div>
    );
  }

  return user ? <HomePage /> : <AuthPage />;
}
