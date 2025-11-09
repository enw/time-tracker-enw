import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import RegisterForm from '../../../components/RegisterForm';

export default function RegisterPage() {
  const token = cookies().get('session')?.value;
  if (token) {
    redirect('/');
  }

  return (
    <div className="card mx-auto flex w-full flex-col gap-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-semibold text-neutral-900">Join Early</h1>
        <p className="text-sm text-neutral-500">Create an account and start capturing every billable minute.</p>
      </header>
      <RegisterForm />
      <p className="text-sm text-neutral-500 text-center">
        Already tracking?{' '}
        <Link href="/login" className="text-primary font-semibold">
          Sign in
        </Link>
      </p>
    </div>
  );
}

