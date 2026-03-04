interface PredictionData {
    alertLevel: string;
    velocityStatus: string;
    message: string;
    averageDailySpend: number;
    velocityRatio: number;
    remainingPercent: number;
}

interface Props {
    prediction: PredictionData;
}

const ALERT_CONFIG: Record<string, { bg: string; border: string; icon: string; text: string }> = {
    SAFE: { bg: 'bg-accent-500/10', border: 'border-accent-500/20', icon: '', text: 'text-accent-400' },
    INFO: { bg: 'bg-primary-500/10', border: 'border-primary-500/20', icon: 'ℹ', text: 'text-primary-400' },
    WARNING: { bg: 'bg-warning-500/10', border: 'border-warning-500/20', icon: '', text: 'text-warning-500' },
    CRITICAL: { bg: 'bg-danger-500/10', border: 'border-danger-500/20', icon: '', text: 'text-danger-500' },
};

const VELOCITY_LABELS: Record<string, { label: string; color: string }> = {
    UNDER_BUDGET: { label: 'Under Budget', color: 'text-accent-400' },
    ON_TRACK: { label: 'On Track', color: 'text-primary-400' },
    SLIGHTLY_OVER: { label: 'Slightly Over', color: 'text-warning-500' },
    OVERSPENDING: { label: 'Overspending', color: 'text-danger-500' },
};

export function PredictionBanner({ prediction }: Props) {
    const config = ALERT_CONFIG[prediction.alertLevel] || ALERT_CONFIG.SAFE;
    const velocity = VELOCITY_LABELS[prediction.velocityStatus] || VELOCITY_LABELS.ON_TRACK;

    return (
        <div className={`${config.bg} border ${config.border} rounded-2xl p-4 animate-slide-up`}>
            <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">{config.icon}</span>
                <div className="flex-1">
                    <p className={`text-sm font-semibold ${config.text}`}>{prediction.message}</p>
                    <div className="flex items-center gap-4 mt-2">
                        <span className={`text-xs font-semibold ${velocity.color}`}>
                            {velocity.label}
                        </span>
                        <span className="text-xs text-surface-200/30">
                            Velocity: {prediction.velocityRatio}x
                        </span>
                        <span className="text-xs text-surface-200/30">
                            {prediction.remainingPercent.toFixed(1)}% left
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
