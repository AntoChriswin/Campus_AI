import { useNavigate, Link } from 'react-router-dom';
import { RegisterForm } from '../components/auth/RegisterForm';

export default function RegisterPage() {
    const navigate = useNavigate();

    const handleSuccess = () => {
        navigate('/onboarding');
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
                    <p className="text-surface-200/60 text-sm mt-1">Your intelligent campus companion</p>
                </div>

                {/* Form Card */}
                <div className="glass-card p-8 animate-slide-up">
                    <h2 className="text-xl font-bold text-surface-50 mb-1">Create your account</h2>
                    <p className="text-sm text-surface-200/60 mb-6">Join your campus AI assistant</p>
                    <RegisterForm onSuccess={handleSuccess} />
                    <p className="mt-5 text-sm text-center text-surface-200/50">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
