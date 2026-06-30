import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Register for a ChatBot AI account',
};

export default function RegisterPage() {
  return <RegisterForm />;
}
