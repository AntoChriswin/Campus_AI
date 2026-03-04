import { useAuthStore } from '../store/authStore';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/auth.api';

export default function DashboardPage() {
    const { user, clearAuth } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try { await logoutUser(); } catch { }
        clearAuth();
        navigate('/login');
    };

    const cards = [
        {
            title: 'Budget Intelligence',
            desc: 'Track spending, get predictions, and simulate expenses',
            icon: '',
            path: '/budget',
            gradient: 'from-emerald-500/10 to-teal-500/10',
            borderColor: 'border-emerald-500/20',
        },
        {
            title: 'Campus Canteens',
            desc: 'Browse menus, check budget compatibility, and order food',
            icon: '',
            path: '/canteens',
            gradient: 'from-orange-500/10 to-amber-500/10',
            borderColor: 'border-orange-500/20',
        },
        {
            title: 'AI Meal Planner',
            desc: 'Get personalized meal plans that fit your budget and taste',
            icon: '',
            path: '/meal-plan',
            gradient: 'from-purple-500/10 to-pink-500/10',
            borderColor: 'border-purple-500/20',
        },
        {
            title: 'Campus Media',
            desc: 'Connect with students, share interests, and stay updated with campus life',
            icon: '',
            path: '/media',
            gradient: 'from-sky-500/10 to-blue-500/10',
            borderColor: 'border-sky-500/20',
        },
        {
            title: 'Profile Settings',
            desc: 'Update your preferences, interests, and notifications',
            icon: '',
            path: '/profile',
            gradient: 'from-primary-500/10 to-indigo-500/10',
            borderColor: 'border-primary-500/20',
        },
    ];


    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-2xl mx-auto animate-fade-in">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <p className="text-sm text-surface-200/40">Welcome back,</p>
                        <h1 className="text-3xl font-extrabold gradient-text">{user?.name || 'Student'}</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            to="/profile"
                            className="w-10 h-10 rounded-xl bg-surface-800/50 border border-surface-700/20 flex items-center justify-center text-surface-200/60 hover:text-primary-400 hover:border-primary-500/30 transition-all"
                        >
                            👤
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="btn-secondary px-4 py-2 text-xs"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="glass-card p-6 mb-6">
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <p className="text-3xl font-extrabold gradient-text"></p>
                            <p className="text-xs text-surface-200/40 mt-1">{user?.department || 'Department'}</p>
                        </div>
                        <div>
                            <p className="text-3xl font-extrabold gradient-text"></p>
                            <p className="text-xs text-surface-200/40 mt-1">{user?.year?.replace('_', ' ') || 'Year'}</p>
                        </div>
                        <div>
                            <p className="text-3xl font-extrabold gradient-text"></p>
                            <p className="text-xs text-surface-200/40 mt-1">{user?.isOnboarded ? 'Active' : 'Setup needed'}</p>
                        </div>
                    </div>
                </div>

                {/* Feature Cards */}
                <div className="space-y-4">
                    <h2 className="text-sm font-semibold text-surface-200/30 uppercase tracking-wider">Features</h2>
                    {cards.map(card => (
                        <Link
                            key={card.path}
                            to={card.path}
                            className={`block glass-card p-5 bg-gradient-to-r ${card.gradient} border ${card.borderColor} hover:scale-[1.02] transition-all duration-200`}
                        >
                            <div className="flex items-center gap-4">
                                <span className="text-3xl">{card.icon}</span>
                                <div>
                                    <h3 className="font-bold text-surface-50">{card.title}</h3>
                                    <p className="text-xs text-surface-200/40 mt-0.5">{card.desc}</p>
                                </div>
                                <span className="ml-auto text-surface-200/20 text-lg">→</span>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Branding Footer */}
                <div className="text-center mt-12">
                    <p className="text-xs text-surface-200/20">
                        CampusAI — Your intelligent campus companion
                    </p>
                </div>
            </div>
        </div>
    );
}
