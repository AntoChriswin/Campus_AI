import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

const INTERESTS = [
    { value: 'tech', label: '💻 Tech', color: 'from-blue-500/20 to-cyan-500/20' },
    { value: 'cultural', label: '🎭 Cultural', color: 'from-purple-500/20 to-pink-500/20' },
    { value: 'sports', label: '⚽ Sports', color: 'from-green-500/20 to-emerald-500/20' },
    { value: 'music', label: '🎵 Music', color: 'from-violet-500/20 to-purple-500/20' },
    { value: 'art', label: '🎨 Art', color: 'from-rose-500/20 to-orange-500/20' },
    { value: 'finance', label: '💰 Finance', color: 'from-yellow-500/20 to-amber-500/20' },
    { value: 'entrepreneurship', label: '🚀 Startup', color: 'from-indigo-500/20 to-blue-500/20' },
    { value: 'gaming', label: '🎮 Gaming', color: 'from-emerald-500/20 to-teal-500/20' },
    { value: 'literature', label: '📚 Literature', color: 'from-amber-500/20 to-yellow-500/20' },
    { value: 'film', label: '🎬 Film', color: 'from-red-500/20 to-rose-500/20' },
    { value: 'fitness', label: '💪 Fitness', color: 'from-lime-500/20 to-green-500/20' },
];

export default function Step3_Interests({ data, onChange, onNext, onBack }: Props) {
    const toggleInterest = (value: string) => {
        const current = data.interests || [];
        if (current.includes(value)) {
            onChange({ interests: current.filter(i => i !== value) });
        } else if (current.length < 6) {
            onChange({ interests: [...current, value] });
        }
    };

    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Your Interests</h3>
                <p className="text-sm text-surface-200/50">
                    Pick 1–6 topics you're passionate about
                    <span className="ml-2 text-primary-400 font-semibold">
                        ({data.interests.length}/6)
                    </span>
                </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
                {INTERESTS.map(interest => {
                    const isSelected = data.interests.includes(interest.value);
                    return (
                        <button
                            key={interest.value}
                            type="button"
                            onClick={() => toggleInterest(interest.value)}
                            className={`relative p-3 rounded-xl text-center transition-all duration-200 ${isSelected
                                ? 'bg-primary-600/20 border-primary-500/50 border shadow-lg shadow-primary-500/10 scale-105'
                                : 'bg-surface-800/30 border border-surface-700/20 hover:border-primary-500/20 hover:scale-102'
                                }`}
                        >
                            <span className="text-xl block mb-1">{interest.label.split(' ')[0]}</span>
                            <span className={`text-xs font-medium ${isSelected ? 'text-primary-300' : 'text-surface-200/60'}`}>
                                {interest.label.split(' ').slice(1).join(' ')}
                            </span>
                            {isSelected && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                                    <span className="text-white text-[10px]">✓</span>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="btn-secondary flex-1 py-3 text-sm">
                    ← Back
                </button>
                <button
                    type="button"
                    onClick={onNext}
                    disabled={data.interests.length === 0}
                    className="btn-primary flex-1 py-3 text-sm"
                >
                    Continue →
                </button>
            </div>
        </div>
    );
}
