import { RegisterForm } from '@/components/auth/register-form';

export default function RegisterPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-6">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-purple-500/10 blur-[120px]" />
                <div className="absolute -bottom-[40%] -right-[20%] w-[80%] h-[80%] rounded-full bg-pink-500/10 blur-[120px]" />
            </div>
            <RegisterForm />
        </div>
    );
}
