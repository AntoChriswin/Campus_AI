import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProgressBar } from './ProgressBar';
import Step1_BasicInfo from './steps/Step1_BasicInfo';
import Step1_CampusMedia from './steps/Step1_CampusMedia';
import Step2_Dietary from './steps/Step2_Dietary';
import Step3_Interests from './steps/Step3_Interests';
import Step4_Budget from './steps/Step4_Budget';
import Step5_Notifications from './steps/Step5_Notifications';
import { completeOnboarding } from '../../api/profile.api';
import { useAuthStore } from '../../store/authStore';

const TOTAL_STEPS = 6;

// This is the data shape collected across all steps
export interface OnboardingData {
    year?: string;
    department?: string;
    clubName?: string;
    clubDomain?: string;
    bio?: string;
    dietaryPreference: string;
    interests: string[];
    startDate?: string;
    endDate?: string;
    budgetAmount?: number;
    savingsGoal?: number;
    preferredBlock?: string;
    notifyEvents: boolean;
    notifyBudgetAlerts: boolean;
    notifyMediaPosts: boolean;
}

const defaultData: OnboardingData = {
    dietaryPreference: 'NO_PREFERENCE',
    interests: [],
    notifyEvents: true,
    notifyBudgetAlerts: true,
    notifyMediaPosts: true
};

export default function OnboardingWizard() {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<OnboardingData>(defaultData);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const updateUser = useAuthStore(s => s.updateUser);

    const update = (partial: Partial<OnboardingData>) => {
        setData(prev => ({ ...prev, ...partial }));
    };

    const next = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
    const back = () => setStep(s => Math.max(s - 1, 1));

    const finish = async () => {
        setSubmitting(true);
        try {
            await completeOnboarding(data);
            updateUser({ isOnboarded: true });
            navigate('/dashboard');
        } catch (err: any) {
            const msg = err?.response?.data?.error?.message || 'Onboarding failed. Please try again.';
            alert(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4">
            <div className="w-full max-w-lg animate-fade-in">
                {/* Header */}
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold gradient-text">Let's set up your profile</h1>
                    <p className="text-surface-200/50 text-sm mt-1">Just a few questions to personalize your experience</p>
                </div>

                {/* Card */}
                <div className="glass-card p-8">
                    <ProgressBar current={step} total={TOTAL_STEPS} />
                    <div className="mt-8">
                        {step === 1 && <Step1_BasicInfo data={data} onChange={update} onNext={next} />}
                        {step === 2 && <Step1_CampusMedia data={data} onChange={update} onNext={next} onBack={back} />}
                        {step === 3 && <Step2_Dietary data={data} onChange={update} onNext={next} onBack={back} />}
                        {step === 4 && <Step3_Interests data={data} onChange={update} onNext={next} onBack={back} />}
                        {step === 5 && <Step4_Budget data={data} onChange={update} onNext={next} onBack={back} />}
                        {step === 6 && (
                            <Step5_Notifications
                                data={data}
                                onChange={update}
                                onBack={back}
                                onFinish={finish}
                                submitting={submitting}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
