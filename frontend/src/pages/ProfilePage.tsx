import { ProfileForm } from '../components/profile/ProfileForm';
import { useAuthStore } from '../store/authStore';
import { logoutUser } from '../api/auth.api';
import { useNavigate, Link } from 'react-router-dom';

export default function ProfilePage() {
    const { user, clearAuth } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch { }
        clearAuth();
        navigate('/login');
    };

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-lg mx-auto animate-fade-in">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <Link to="/dashboard" className="text-xs text-primary-400 hover:text-primary-300 transition-colors">
                            ← Back to Dashboard
                        </Link>
                        <h1 className="text-2xl font-bold gradient-text mt-1">Profile</h1>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="btn-secondary px-4 py-2 text-sm"
                    >
                        Sign Out
                    </button>
                </div>

                {/* User Card */}
                <div className="glass-card p-6 mb-6 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-600/20 border border-primary-500/30 flex items-center justify-center text-2xl">
                        {user?.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div>
                        <h2 className="font-bold text-surface-50 text-lg">{user?.name}</h2>
                        <p className="text-sm text-surface-200/50">{user?.email}</p>
                        {user?.department && (
                            <p className="text-xs text-primary-400 mt-0.5">{user.department} · {user.year?.replace('_', ' ')}</p>
                        )}
                    </div>
                </div>

                {/* Profile Form */}
                <div className="glass-card p-6">
                    <ProfileForm />
                </div>
            </div>
        </div>
    );
}
