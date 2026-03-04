import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/authStore';
import { loginUser } from '../../api/auth.api';

const schema = z.object({
    email: z.string().email('Enter a valid email'),
    password: z.string().min(1, 'Password is required')
});

type FormData = z.infer<typeof schema>;

interface Props {
    onSuccess: () => void;
}

export function LoginForm({ onSuccess }: Props) {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
        resolver: zodResolver(schema)
    });

    const setAuth = useAuthStore(s => s.setAuth);
    const [serverError, setServerError] = useState('');

    const onSubmit = async (data: FormData) => {
        setServerError('');
        try {
            const res = await loginUser(data);
            setAuth(res.data.data.user, res.data.data.accessToken);
            onSuccess();
        } catch (err: any) {
            setServerError(err.response?.data?.message || 'Login failed. Try again.');
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
                <div className="p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-danger-500 text-sm animate-slide-up">
                    {serverError}
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Email</label>
                <input
                    {...register('email')}
                    type="email"
                    placeholder="alex@university.edu"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
                {errors.email && <p className="text-danger-500 text-xs mt-1.5">{errors.email.message}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Password</label>
                <input
                    {...register('password')}
                    type="password"
                    placeholder="Enter your password"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
                {errors.password && <p className="text-danger-500 text-xs mt-1.5">{errors.password.message}</p>}
            </div>
            <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-sm"
            >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
        </form>
    );
}
