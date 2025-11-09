import '../globals.css';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-surfaceMuted text-neutral-700">
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
          {children}
        </main>
      </body>
    </html>
  );
}

