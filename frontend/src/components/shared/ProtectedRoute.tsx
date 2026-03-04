import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { FloatingAssistant } from './FloatingAssistant';

interface Props {
    children: React.ReactNode;
    requireOnboarded?: boolean;
}

export function ProtectedRoute({ children, requireOnboarded = false }: Props) {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (requireOnboarded && !user?.isOnboarded) {
        return <Navigate to="/onboarding" replace />;
    }

    return (
        <>
            {children}
            {user?.isOnboarded && <FloatingAssistant />}
        </>
    );
}
