import { Suspense } from 'react';
import { LoginForm } from './form';

export const metadata = { title: 'Entrar · Lader Design Hub' };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
