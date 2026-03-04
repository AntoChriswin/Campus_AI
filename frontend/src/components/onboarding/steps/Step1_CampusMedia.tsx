import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

const DOMAINS = [
    'TECH', 'CULTURAL', 'SPORTS', 'MUSIC', 'ART', 'FINANCE', 
    'ENTREPRENEURSHIP', 'GAMING', 'LITERATURE', 'FILM', 
    'FITNESS', 'COMMUNITY', 'OTHER'
];

export default function Step1_CampusMedia({ data, onChange, onNext, onBack }: Props) {
    const isComplete = data.clubName && data.clubDomain && data.bio;

    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Campus Media Profile</h3>
                <p className="text-sm text-surface-200/50">To connect with the campus, tell us about your club involvement</p>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Which club are you in? *</label>
                <input
                    type="text"
                    value={data.clubName || ''}
                    onChange={e => onChange({ clubName: e.target.value })}
                    placeholder="e.g. Tech Innovators Club"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Club Domain *</label>
                <select
                    value={data.clubDomain || ''}
                    onChange={e => onChange({ clubDomain: e.target.value })}
                    className="glass-input w-full px-4 py-3 text-sm appearance-none"
                >
                    <option value="" disabled>Select domain</option>
                    {DOMAINS.map(d => (
                        <option key={d} value={d}>{d}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Bio (About yourself) *</label>
                <textarea
                    value={data.bio || ''}
                    onChange={e => onChange({ bio: e.target.value })}
                    placeholder="Tell other students what you're interested in..."
                    rows={3}
                    className="glass-input w-full px-4 py-3 text-sm resize-none"
                />
            </div>

            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex-1 px-4 py-3 rounded-xl border border-surface-700 text-surface-300 text-sm font-medium hover:bg-surface-800/50 transition-all"
                >
                    Back
                </button>
                <button
                    type="button"
                    onClick={onNext}
                    disabled={!isComplete}
                    className="flex-[2] btn-primary py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Continue →
                </button>
            </div>
        </div>
    );
}
