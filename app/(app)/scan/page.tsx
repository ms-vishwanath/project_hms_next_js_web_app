'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, Spinner, Button } from '@heroui/react';
import { useAuthStore } from '@/store/useAuthStore';

export default function ScanPage() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get('roomId');
  const router = useRouter();
  const { token, isHydrated } = useAuthStore();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [roomDetails, setRoomDetails] = useState<{ room_number: string, floor_name: string } | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    
    if (!roomId) {
      setStatus('error');
      setErrorMsg('No room ID provided in the URL.');
      return;
    }

    if (!token) {
      // Not logged in -> redirect to login with callback URL
      const currentUrl = `/scan?roomId=${roomId}`;
      router.push(`/login?callbackUrl=${encodeURIComponent(currentUrl)}`);
      return;
    }

    const markLocation = async () => {
      try {
        const res = await fetch('/api/users/scan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ room_id: roomId })
        });
        
        const data = await res.json();
        if (res.ok) {
          setStatus('success');
          setRoomDetails(data.room);
        } else {
          setStatus('error');
          setErrorMsg(data.message || 'Failed to update location');
        }
      } catch (e) {
        setStatus('error');
        setErrorMsg('An error occurred while updating location');
      }
    };

    markLocation();
  }, [roomId, token, isHydrated, router]);

  if (!isHydrated) return null;

  return (
    <div className="flex h-[80vh] w-full items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <CardHeader className="flex justify-center pb-0 pt-6">
          <h1 className="text-2xl font-bold w-full text-center">Location Update</h1>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-6 flex flex-col items-center gap-4">
          {status === 'loading' && (
            <>
              <Spinner size="lg" />
              <p className="text-default-500">Marking your location...</p>
            </>
          )}
          {status === 'success' && (
            <>
              <div className="text-success text-5xl mb-2">✓</div>
              <p className="text-lg font-medium text-gray-800">
                Location updated to:
              </p>
              <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg font-bold text-xl my-2">
                {roomDetails?.floor_name} - Room {roomDetails?.room_number}
              </div>
              <Button variant="primary" className="mt-4 w-full" onPress={() => router.push('/dashboard')}>
                Go to Dashboard
              </Button>
            </>
          )}
          {status === 'error' && (
            <>
              <div className="text-danger text-4xl mb-2">✗</div>
              <p className="text-danger">{errorMsg}</p>
              <Button variant="ghost" className="mt-4" onPress={() => router.push('/dashboard')}>
                Go to Dashboard
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
