interface Props {
    current: number;
    total: number;
}

export function ProgressBar({ current, total }: Props) {
    const progress = (current / total) * 100;

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-surface-200/50 font-medium">Step {current} of {total}</span>
                <span className="text-xs text-primary-400 font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-2 bg-surface-800/50 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                        width: `${progress}%`,
                        background: 'linear-gradient(90deg, #6366f1 0%, #34d399 100%)'
                    }}
                />
            </div>
        </div>
    );
}
