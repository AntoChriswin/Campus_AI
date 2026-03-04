import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import ProfilePage from './pages/ProfilePage';
import DashboardPage from './pages/DashboardPage';
import BudgetPage from './pages/BudgetPage';
import CanteenPage from './pages/CanteenPage';
import CanteenDetailPage from './pages/CanteenDetailPage';
import MealPlanPage from './pages/MealPlanPage';
import MediaFeedPage from './pages/MediaFeedPage';
import MediaProfilePage from './pages/MediaProfilePage';
import AssistantPage from './pages/AssistantPage';
import { ProtectedRoute } from './components/shared/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Onboarding */}
        <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

        {/* Core pages */}
        <Route path="/dashboard" element={<ProtectedRoute requireOnboarded><DashboardPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute requireOnboarded><ProfilePage /></ProtectedRoute>} />
        <Route path="/budget" element={<ProtectedRoute requireOnboarded><BudgetPage /></ProtectedRoute>} />

        {/* Feature 03 — Canteen & Meal Planner */}
        <Route path="/canteens" element={<ProtectedRoute requireOnboarded><CanteenPage /></ProtectedRoute>} />
        <Route path="/canteens/:id" element={<ProtectedRoute requireOnboarded><CanteenDetailPage /></ProtectedRoute>} />
        <Route path="/meal-plan" element={<ProtectedRoute requireOnboarded><MealPlanPage /></ProtectedRoute>} />

        {/* Campus Media */}
        <Route path="/media" element={<ProtectedRoute requireOnboarded><MediaFeedPage /></ProtectedRoute>} />
        <Route path="/media/profile/:userId" element={<ProtectedRoute requireOnboarded><MediaProfilePage /></ProtectedRoute>} />

        {/* Feature 04 — Conversational Assistant */}
        <Route path="/assistant" element={<ProtectedRoute requireOnboarded><AssistantPage /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
