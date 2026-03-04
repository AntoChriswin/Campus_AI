import OnboardingWizard from '../components/onboarding/OnboardingWizard';
import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';

export default function OnboardingPage() {
    const user = useAuthStore(s => s.user);

    // If already onboarded, redirect to dashboard
    if (user?.isOnboarded) {
        return <Navigate to="/dashboard" replace />;
    }

    return <OnboardingWizard />;
}
