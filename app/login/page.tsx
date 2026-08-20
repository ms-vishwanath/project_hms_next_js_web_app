'use client';

import { useForm } from 'react-hook-form';
import { Button, TextField, Label, Input, FieldError, Card, CardContent, CardHeader, Spinner } from '@heroui/react';
import { useAuthStore } from '@/store/useAuthStore';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';

function LoginContent() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { setToken, setUser } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (res.ok) {
        setToken(json.token);
        setUser(json.user);
        router.push(callbackUrl || '/dashboard');
      } else {
        setError(json.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex justify-center pb-0 pt-6">
          <h1 className="text-2xl font-bold text-center w-full">Welcome to HMS</h1>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <TextField isInvalid={!!errors.username} className="flex flex-col gap-1">
              <Label>Username</Label>
              <Input
                {...register('username', { required: 'Username is required' })}
                placeholder="Enter your username"
              />
              {errors.username?.message && (
                <FieldError className="text-sm text-danger">
                  {errors.username.message as string}
                </FieldError>
              )}
            </TextField>

            <TextField isInvalid={!!errors.password} className="flex flex-col gap-1">
              <Label>Password</Label>
              <Input
                {...register('password', { required: 'Password is required' })}
                type="password"
                placeholder="Enter your password"
              />
              {errors.password?.message && (
                <FieldError className="text-sm text-danger">
                  {errors.password.message as string}
                </FieldError>
              )}
            </TextField>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button
              fullWidth
              type="submit"
              variant="primary"
              isPending={isLoading}
              className="mt-4"
            >
              {isLoading ? <Spinner size="sm" color="current" /> : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex h-screen w-full items-center justify-center"><Spinner size="lg" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
