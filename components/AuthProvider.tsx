'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { Spinner } from '@heroui/react';
import { useRouter, usePathname } from 'next/navigation';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { token, user, setUser, logout, isHydrated } = useAuthStore();
  const [isVerifying, setIsVerifying] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isHydrated) return;

    const verifyAuth = async () => {
      if (!token) {
        setIsVerifying(false);
        if (pathname !== '/login') {
          router.push('/login');
        }
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          if (pathname === '/login' || pathname === '/') {
             const params = new URLSearchParams(window.location.search);
             const callbackUrl = params.get('callbackUrl');
             router.push(callbackUrl || '/dashboard');
          }
        } else {
          // Token invalid or expired
          logout();
          if (pathname !== '/login') {
            router.push('/login');
          }
        }
      } catch (error) {
        console.error('Auth verification failed', error);
        logout();
        if (pathname !== '/login') {
          router.push('/login');
        }
      } finally {
        setIsVerifying(false);
      }
    };

    verifyAuth();
  }, [isHydrated, token, pathname, router, setUser, logout]);

  if (!isHydrated || isVerifying) {
    return (
      <div className="flex flex-col h-screen w-full items-center justify-center gap-4 bg-gray-50">
        <Spinner size="lg" />
        <p className="text-default-500 font-medium">Verifying session...</p>
      </div>
    );
  }

  return <>{children}</>;
}
