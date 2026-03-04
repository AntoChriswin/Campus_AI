import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

const DIETARY_OPTIONS = [
    { value: 'VEG', label: '🥗 Vegetarian', desc: 'Plant-based meals only' },
    { value: 'NON_VEG', label: '🍗 Non-Vegetarian', desc: 'All types of food' },
    { value: 'VEGAN', label: '🌱 Vegan', desc: 'No animal products' },
    { value: 'NO_PREFERENCE', label: '🍽️ No Preference', desc: 'Show me everything' },
];

export default function Step2_Dietary({ data, onChange, onNext, onBack }: Props) {
    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Dietary Preferences</h3>
                <p className="text-sm text-surface-200/50">We'll customize meal recommendations for you</p>
            </div>

            <div className="space-y-3">
                {DIETARY_OPTIONS.map(opt => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange({ dietaryPreference: opt.value })}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200 text-left ${data.dietaryPreference === opt.value
                            ? 'bg-primary-600/15 border-primary-500/40 border shadow-lg shadow-primary-500/5'
                            : 'bg-surface-800/30 border border-surface-700/20 hover:border-primary-500/20'
                            }`}
                    >
                        <span className="text-2xl">{opt.label.split(' ')[0]}</span>
                        <div>
                            <p className={`text-sm font-semibold ${data.dietaryPreference === opt.value ? 'text-primary-300' : 'text-surface-200'}`}>
                                {opt.label.split(' ').slice(1).join(' ')}
                            </p>
                            <p className="text-xs text-surface-200/40">{opt.desc}</p>
                        </div>
                    </button>
                ))}
            </div>

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="btn-secondary flex-1 py-3 text-sm">
                    ← Back
                </button>
                <button type="button" onClick={onNext} className="btn-primary flex-1 py-3 text-sm">
                    Continue →
                </button>
            </div>
        </div>
    );
}
