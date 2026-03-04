import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onNext: () => void;
}

const YEARS = [
    { value: 'FIRST', label: '1st Year' },
    { value: 'SECOND', label: '2nd Year' },
    { value: 'THIRD', label: '3rd Year' },
    { value: 'FOURTH', label: '4th Year' },
    { value: 'POSTGRADUATE', label: 'Postgraduate' },
    { value: 'PHD', label: 'PhD' },
];

export default function Step1_BasicInfo({ data, onChange, onNext }: Props) {
    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Tell us about yourself</h3>
                <p className="text-sm text-surface-200/50">This helps us personalize your experience</p>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Year of Study</label>
                <div className="grid grid-cols-3 gap-2">
                    {YEARS.map(y => (
                        <button
                            key={y.value}
                            type="button"
                            onClick={() => onChange({ year: y.value })}
                            className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${data.year === y.value
                                ? 'bg-primary-600/20 border-primary-500 text-primary-300 border'
                                : 'bg-surface-800/30 border border-surface-700/30 text-surface-200/60 hover:border-primary-500/30'
                                }`}
                        >
                            {y.label}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-surface-200 mb-1.5">Department</label>
                <input
                    type="text"
                    value={data.department || ''}
                    onChange={e => onChange({ department: e.target.value })}
                    placeholder="e.g. Computer Science"
                    className="glass-input w-full px-4 py-3 text-sm"
                />
            </div>

            <button
                type="button"
                onClick={onNext}
                className="btn-primary w-full py-3 text-sm"
            >
                Continue →
            </button>
        </div>
    );
}
