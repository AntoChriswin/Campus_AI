import type { OnboardingData } from '../OnboardingWizard';

interface Props {
    data: OnboardingData;
    onChange: (partial: Partial<OnboardingData>) => void;
    onBack: () => void;
    onFinish: () => void;
    submitting: boolean;
}

const NOTIFICATION_OPTIONS = [
    { key: 'notifyEvents' as const, label: '🎉 Campus Events', desc: 'Get notified about events matching your interests' },
    { key: 'notifyBudgetAlerts' as const, label: '💰 Budget Alerts', desc: 'Warnings when your spending is high' },
    { key: 'notifyMediaPosts' as const, label: '🏛️ Media Feed', desc: 'Updates from students you follow' },
];

export default function Step5_Notifications({ data, onChange, onBack, onFinish, submitting }: Props) {
    return (
        <div className="space-y-6 animate-slide-up">
            <div>
                <h3 className="text-lg font-bold text-surface-50 mb-1">Notifications</h3>
                <p className="text-sm text-surface-200/50">Choose what updates you'd like to receive</p>
            </div>

            <div className="space-y-3">
                {NOTIFICATION_OPTIONS.map(opt => (
                    <div
                        key={opt.key}
                        className="flex items-center justify-between p-4 rounded-xl bg-surface-800/30 border border-surface-700/20"
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">{opt.label.split(' ')[0]}</span>
                            <div>
                                <p className="text-sm font-medium text-surface-200">{opt.label.split(' ').slice(1).join(' ')}</p>
                                <p className="text-xs text-surface-200/40">{opt.desc}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => onChange({ [opt.key]: !data[opt.key] })}
                            className={`relative w-11 h-6 rounded-full transition-all duration-300 ${data[opt.key]
                                ? 'bg-primary-500'
                                : 'bg-surface-700/50'
                                }`}
                        >
                            <div
                                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${data[opt.key] ? 'translate-x-5.5' : 'translate-x-0.5'
                                    }`}
                            />
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="btn-secondary flex-1 py-3 text-sm">
                    ← Back
                </button>
                <button
                    type="button"
                    onClick={onFinish}
                    disabled={submitting}
                    className="btn-primary flex-1 py-3 text-sm"
                >
                    {submitting ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            Setting up...
                        </span>
                    ) : (
                        '✨ Complete Setup'
                    )}
                </button>
            </div>
        </div>
    );
}
