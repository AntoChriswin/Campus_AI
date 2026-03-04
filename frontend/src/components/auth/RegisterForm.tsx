import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../store/authStore';
import { registerUser } from '../../api/auth.api';

const schema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z
        .string()
        .min(8, 'At least 8 characters')
        .regex(/[A-Z]/, 'Include at least one uppercase letter')
        .regex(/[0-9]/, 'Include at least one number')
});

type FormData = z.infer<typeof schema>;

interface Props {
    onSuccess: () => void;
}

export function RegisterForm({ onSuccess }: Props) {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
        resolver: zodResolver(schema)
    });

    const setAuth = useAuthStore(s => s.setAuth);
    const [serverError, setServerError] = useState('');

    const onSubmit = async (data: FormData) => {
        setServerError('');
        try {
            const res = await registerUser(data);
            setAuth(res.data.data.user, res.data.data.accessToken);
            onSuccess();
        } catch (err: any) {
            setServerError(err.response?.data?.message || 'Registration failed. Try again.');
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
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Full Name</label>
                <input
                    {...register('name')}
                    type="text"
                    placeholder="Alex Johnson"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
                {errors.name && <p className="text-danger-500 text-xs mt-1.5">{errors.name.message}</p>}
            </div>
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
                    placeholder="Min 8 chars, 1 uppercase, 1 number"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
                {errors.password && <p className="text-danger-500 text-xs mt-1.5">{errors.password.message}</p>}
            </div>
            <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-sm"
            >
                {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
        </form>
    );
}
