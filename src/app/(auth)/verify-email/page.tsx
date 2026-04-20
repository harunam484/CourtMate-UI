'use client';
import { useSearchParams } from 'next/navigation';
import { useVerifyEmail } from '@/hooks/mutations/auth/useVerifyEmail';
import Link from 'next/link';

export default function VerifyEmailPage() {
  const token = useSearchParams().get('token');
  const { isLoading, isSuccess, isError } = useVerifyEmail(token);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border p-8 text-center">
        {isLoading && (
          <>
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-600">Verifying your email...</p>
          </>
        )}
        {isSuccess && (
          <>
            <div className="text-4xl mb-4">✅</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Email verified!</h2>
            <p className="text-sm text-slate-500 mb-6">Your email has been verified. You can now log in.</p>
            <Link href="/login" className="inline-block px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
              Go to Login
            </Link>
          </>
        )}
        {isError && (
          <>
            <div className="text-4xl mb-4">❌</div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Verification failed</h2>
            <p className="text-sm text-slate-500 mb-6">The link is invalid or has expired.</p>
            <Link href="/login" className="text-sm text-blue-600 hover:underline">Back to login</Link>
          </>
        )}
      </div>
    </div>
  );
}