import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const API_BASE_URL =
  process.env.WORKER_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://127.0.0.1:8787';

export async function POST(request: Request) {
  const token = cookies().get('session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 });
  }

  const body = await request.json();
  const res = await fetch(`${API_BASE_URL}/api/timer/start`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const payload = await res.json();
  return NextResponse.json(payload, { status: res.status });
}

