import { env } from '@/shared/config';

export function LoginPage() {
  return <h1 className="font-heading text-xl font-semibold">{env.APP_NAME}</h1>;
}
