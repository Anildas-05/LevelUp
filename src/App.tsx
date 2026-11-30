import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { DsaProvider } from '@/context/DsaContext';
import { FitnessProvider } from '@/context/FitnessContext';
import { CareerProvider } from '@/context/CareerContext';
import { SkillsProvider } from '@/context/SkillsContext';
import { CalendarRemindersProvider } from '@/context/CalendarRemindersContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminRoute } from '@/components/auth/AdminRoute';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { DsaPage } from '@/pages/DsaPage';
import { FitnessPage } from '@/pages/FitnessPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { PlacementPrepPage } from '@/pages/PlacementPrepPage';
import { SkillsPage } from '@/pages/SkillsPage';
import { SkillDetailPage } from '@/pages/SkillDetailPage';
import { CalendarPage } from '@/pages/CalendarPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { PublicProfilePage } from '@/pages/PublicProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AdminPage } from '@/pages/AdminPage';
import { OwnerSetupPage } from '@/pages/OwnerSetupPage';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/pages/AuthPages';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DsaProvider>
            <FitnessProvider>
              <CareerProvider>
                <SkillsProvider>
                  <CalendarRemindersProvider>
                    <BrowserRouter>
                      <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/u/:username" element={<PublicProfilePage />} />

                        <Route
                          element={
                            <ProtectedRoute>
                              <AppShell />
                            </ProtectedRoute>
                          }
                        >
                          <Route path="/" element={<DashboardPage />} />
                          <Route path="/dsa" element={<DsaPage />} />
                          <Route path="/fitness" element={<FitnessPage />} />
                          <Route path="/projects" element={<ProjectsPage />} />
                          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
                          <Route path="/placement-prep" element={<PlacementPrepPage />} />
                          <Route path="/skills" element={<SkillsPage />} />
                          <Route path="/skills/:skillId" element={<SkillDetailPage />} />
                          <Route path="/calendar" element={<CalendarPage />} />
                          <Route path="/analytics" element={<AnalyticsPage />} />
                          <Route path="/achievements" element={<AchievementsPage />} />
                          <Route path="/profile" element={<ProfilePage />} />
                          <Route path="/settings" element={<SettingsPage />} />
                          <Route path="/owner-setup" element={<OwnerSetupPage />} />
                          <Route
                            path="/admin"
                            element={
                              <AdminRoute>
                                <AdminPage />
                              </AdminRoute>
                            }
                          />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </BrowserRouter>
                  </CalendarRemindersProvider>
                </SkillsProvider>
              </CareerProvider>
            </FitnessProvider>
          </DsaProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
