import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { getProfile, updateProfile } from '../../api/profile.api';

const INTERESTS = [
    'tech', 'cultural', 'sports', 'music', 'art',
    'finance', 'entrepreneurship', 'gaming', 'literature', 'film', 'fitness'
];

const YEARS = [
    { value: 'FIRST', label: '1st Year' },
    { value: 'SECOND', label: '2nd Year' },
    { value: 'THIRD', label: '3rd Year' },
    { value: 'FOURTH', label: '4th Year' },
    { value: 'POSTGRADUATE', label: 'Postgraduate' },
    { value: 'PHD', label: 'PhD' },
];

const DOMAINS = [
    'TECH', 'CULTURAL', 'SPORTS', 'MUSIC', 'ART', 'FINANCE', 
    'ENTREPRENEURSHIP', 'GAMING', 'LITERATURE', 'FILM', 
    'FITNESS', 'COMMUNITY', 'OTHER'
];

export function ProfileForm() {
    const user = useAuthStore(s => s.user);
    const updateUser = useAuthStore(s => s.updateUser);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        year: '',
        department: '',
        clubName: '',
        clubDomain: '',
        bio: '',
        dietaryPreference: 'NO_PREFERENCE',
        interests: [] as string[],
        budgetAmount: undefined as number | undefined,
        savingsGoal: undefined as number | undefined,
        notifyEvents: true,
        notifyBudgetAlerts: true,
        notifyMediaPosts: true,
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await getProfile();
            const p = res.data.data;
            setFormData({
                name: user?.name || '',
                year: user?.year || '',
                department: user?.department || '',
                clubName: p.clubName || '',
                clubDomain: p.clubDomain || '',
                bio: p.bio || '',
                dietaryPreference: p.dietaryPreference,
                interests: p.interests || [],
                budgetAmount: p.budgetAmount,
                savingsGoal: p.savingsGoal,
                notifyEvents: p.notifyEvents,
                notifyBudgetAlerts: p.notifyBudgetAlerts,
                notifyMediaPosts: p.notifyMediaPosts,
            });
        } catch {
            // Profile may not exist
        } finally {
            setLoading(false);
        }
    };

    const toggleInterest = (value: string) => {
        setFormData(prev => {
            const interests = prev.interests.includes(value)
                ? prev.interests.filter(i => i !== value)
                : prev.interests.length < 6 ? [...prev.interests, value] : prev.interests;
            return { ...prev, interests };
        });
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');
        try {
            await updateProfile(formData);
            updateUser({ name: formData.name, year: formData.year, department: formData.department });
            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch {
            setMessage('Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {message && (
                <div className={`p-3 rounded-xl text-sm animate-slide-up ${message.includes('success')
                    ? 'bg-accent-500/10 border border-accent-500/20 text-accent-400'
                    : 'bg-danger-500/10 border border-danger-500/20 text-danger-500'
                    }`}>
                    {message}
                </div>
            )}

            {/* Basic Info */}
            <section>
                <h3 className="text-sm font-semibold text-surface-200/50 uppercase tracking-wider mb-4">Basic Information</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-surface-200 mb-1.5">Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                            className="glass-input w-full px-4 py-3 text-sm"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-surface-200 mb-1.5">Year</label>
                            <select
                                value={formData.year}
                                onChange={e => setFormData(p => ({ ...p, year: e.target.value }))}
                                className="glass-input w-full px-4 py-3 text-sm"
                            >
                                <option value="">Select</option>
                                {YEARS.map(y => (
                                    <option key={y.value} value={y.value}>{y.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-surface-200 mb-1.5">Department</label>
                            <input
                                type="text"
                                value={formData.department}
                                onChange={e => setFormData(p => ({ ...p, department: e.target.value }))}
                                className="glass-input w-full px-4 py-3 text-sm"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-surface-200 mb-1.5">Club Name</label>
                            <input
                                type="text"
                                value={formData.clubName}
                                onChange={e => setFormData(p => ({ ...p, clubName: e.target.value }))}
                                className="glass-input w-full px-4 py-3 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-surface-200 mb-1.5">Club Domain</label>
                            <select
                                value={formData.clubDomain}
                                onChange={e => setFormData(p => ({ ...p, clubDomain: e.target.value }))}
                                className="glass-input w-full px-4 py-3 text-sm"
                            >
                                <option value="">Select</option>
                                {DOMAINS.map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-surface-200 mb-1.5">Bio</label>
                        <textarea
                            value={formData.bio}
                            onChange={e => setFormData(p => ({ ...p, bio: e.target.value }))}
                            rows={3}
                            className="glass-input w-full px-4 py-3 text-sm resize-none"
                        />
                    </div>
                </div>
            </section>

            {/* Dietary */}
            <section>
                <h3 className="text-sm font-semibold text-surface-200/50 uppercase tracking-wider mb-4">Dietary Preference</h3>
                <div className="grid grid-cols-2 gap-3">
                    {['VEG', 'NON_VEG', 'VEGAN', 'NO_PREFERENCE'].map(opt => (
                        <button
                            key={opt}
                            type="button"
                            onClick={() => setFormData(p => ({ ...p, dietaryPreference: opt }))}
                            className={`py-2.5 rounded-xl text-xs font-medium transition-all ${formData.dietaryPreference === opt
                                ? 'bg-primary-600/20 border-primary-500 text-primary-300 border'
                                : 'bg-surface-800/30 border border-surface-700/30 text-surface-200/60 hover:border-primary-500/30'
                                }`}
                        >
                            {opt.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </section>

            {/* Interests */}
            <section>
                <h3 className="text-sm font-semibold text-surface-200/50 uppercase tracking-wider mb-4">
                    Interests ({formData.interests.length}/6)
                </h3>
                <div className="flex flex-wrap gap-2">
                    {INTERESTS.map(interest => (
                        <button
                            key={interest}
                            type="button"
                            onClick={() => toggleInterest(interest)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${formData.interests.includes(interest)
                                ? 'bg-primary-600/20 border-primary-500 text-primary-300 border'
                                : 'bg-surface-800/30 border border-surface-700/30 text-surface-200/60 hover:border-primary-500/30'
                                }`}
                        >
                            {interest}
                        </button>
                    ))}
                </div>
            </section>

            {/* Notifications */}
            <section>
                <h3 className="text-sm font-semibold text-surface-200/50 uppercase tracking-wider mb-4">Notifications</h3>
                <div className="space-y-3">
                    {[
                        { key: 'notifyEvents' as const, label: 'Campus Events' },
                        { key: 'notifyBudgetAlerts' as const, label: 'Budget Alerts' },
                        { key: 'notifyMediaPosts' as const, label: 'Media Feed Updates' },
                    ].map(opt => (
                        <div key={opt.key} className="flex items-center justify-between p-3 rounded-xl bg-surface-800/20">
                            <span className="text-sm text-surface-200">{opt.label}</span>
                            <button
                                type="button"
                                onClick={() => setFormData(p => ({ ...p, [opt.key]: !p[opt.key] }))}
                                className={`w-10 h-5.5 rounded-full transition-all duration-300 relative ${formData[opt.key] ? 'bg-primary-500' : 'bg-surface-700/50'
                                    }`}
                            >
                                <div className={`absolute top-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-transform duration-300 ${formData[opt.key] ? 'translate-x-5' : 'translate-x-0.5'
                                    }`} />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary w-full py-3 text-sm"
            >
                {saving ? 'Saving...' : 'Save Changes'}
            </button>
        </div>
    );
}
