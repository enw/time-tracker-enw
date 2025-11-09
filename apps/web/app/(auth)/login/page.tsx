import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import LoginForm from '../../../components/LoginForm';

export default function LoginPage() {
  const token = cookies().get('session')?.value;
  if (token) {
    redirect('/');
  }

  return (
    <div className="card mx-auto flex w-full flex-col gap-6">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-semibold text-neutral-900">Welcome back</h1>
        <p className="text-sm text-neutral-500">Sign in to track your time effortlessly.</p>
      </header>
      <LoginForm />
      <p className="text-sm text-neutral-500 text-center">
        Need an account?{' '}
        <Link href="/register" className="text-primary font-semibold">
          Create one
        </Link>
      </p>
    </div>
  );
}

