import { useNavigate, Link } from 'react-router-dom';
import { LoginForm } from '../components/auth/LoginForm';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
    const navigate = useNavigate();
    const user = useAuthStore(s => s.user);

    const handleSuccess = () => {
        if (user && !user.isOnboarded) {
            navigate('/onboarding');
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-md animate-fade-in">
                {/* Logo / Branding */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600/20 border border-primary-500/30 mb-4">
                        <span className="text-3xl">🎓</span>
                    </div>
                    <h1 className="text-3xl font-bold gradient-text">CampusAI</h1>
                    <p className="text-surface-200/60 text-sm mt-1">Welcome back to your campus</p>
                </div>

                {/* Form Card */}
                <div className="glass-card p-8 animate-slide-up">
                    <h2 className="text-xl font-bold text-surface-50 mb-1">Sign in</h2>
                    <p className="text-sm text-surface-200/60 mb-6">Access your personalized dashboard</p>
                    <LoginForm onSuccess={handleSuccess} />
                    <p className="mt-5 text-sm text-center text-surface-200/50">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
