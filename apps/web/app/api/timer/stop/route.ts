import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE_URL =
  process.env.WORKER_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://127.0.0.1:8787';

export async function POST() {
  const token = cookies().get('session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });
  }

  const res = await fetch(`${API_BASE_URL}/api/timer/stop`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const payload = await res.json();
  return NextResponse.json(payload, { status: res.status });
}

