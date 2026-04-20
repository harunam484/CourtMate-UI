'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { useRegister } from '@/hooks/mutations/auth/useRegister';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
  phoneNumber: z.string().optional(),
  userType: z.enum(['LAWYER', 'STUDENT']),
  nbaNumber: z.string().optional(),
  nbaBranch: z.string().optional(),
  practiceLocation: z.string().optional(),
acceptedTerms: z.literal(true).refine(val => val === true, {
  message: 'You must accept the terms'
}),
  acceptedDisclaimer:  z.literal(true).refine(val => val === true, { message: 'You must accept the disclaimer' }),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { mutate: register, isPending, isSuccess } = useRegister();
  const [userType, setUserType] = useState<'LAWYER' | 'STUDENT'>('STUDENT');

  const { register: field, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { userType: 'STUDENT' },
  });

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✉️</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Check your email</h2>
          <p className="text-sm text-slate-500">
            We've sent a verification link to your email address. Please verify before logging in.
          </p>
          <Link href="/login" className="mt-6 inline-block text-sm text-blue-600 hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
        <p className="text-sm text-slate-500 mb-6">Join CourtMate today</p>

        <form onSubmit={handleSubmit((data) => register(data))} className="space-y-4">
          {/* Account type */}
          <div>
            <Label>Account Type</Label>
            <div className="grid grid-cols-2 gap-3 mt-1">
              {(['STUDENT', 'LAWYER'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setUserType(type)}
                  className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                    userType === type
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {type === 'STUDENT' ? '🎓 Student' : '⚖️ Lawyer'}
                </button>
              ))}
            </div>
            <input type="hidden" {...field('userType')} value={userType} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>First Name</Label>
              <Input {...field('firstName')} />
              {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <Label>Last Name</Label>
              <Input {...field('lastName')} />
              {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <Label>Email</Label>
            <Input type="email" {...field('email')} />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <Label>Password</Label>
            <Input type="password" {...field('password')} />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <Label>Phone Number (optional)</Label>
            <Input type="tel" {...field('phoneNumber')} />
          </div>

          {/* Lawyer-only fields */}
          {userType === 'LAWYER' && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Lawyer Details</p>
              <div>
                <Label>NBA Number</Label>
                <Input {...field('nbaNumber')} />
              </div>
              <div>
                <Label>NBA Branch</Label>
                <Input {...field('nbaBranch')} />
              </div>
              <div>
                <Label>Practice Location</Label>
                <Input {...field('practiceLocation')} />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" {...field('acceptedTerms')} className="mt-0.5" />
              <span className="text-sm text-slate-600">
                I accept the{' '}
                <Link href="/terms" className="text-blue-600 hover:underline">Terms of Use</Link>
              </span>
            </label>
            {errors.acceptedTerms && <p className="text-xs text-red-500">{errors.acceptedTerms.message}</p>}

            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" {...field('acceptedDisclaimer')} className="mt-0.5" />
              <span className="text-sm text-slate-600">
                I accept the{' '}
                <Link href="/disclaimer" className="text-blue-600 hover:underline">Disclaimer</Link>
              </span>
            </label>
            {errors.acceptedDisclaimer && <p className="text-xs text-red-500">{errors.acceptedDisclaimer.message}</p>}
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-sm text-center text-slate-500 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}