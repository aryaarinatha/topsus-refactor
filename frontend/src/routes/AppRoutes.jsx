import { Navigate, Route, Routes } from 'react-router-dom';

import MainLayout from '../components/layout/MainLayout';
import ProtectedRoute from '../components/protected/ProtectedRoute';
import RoleRoute from '../components/protected/RoleRoute';

import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import DosenPage from '../pages/DosenPage';
import MahasiswaPage from '../pages/MahasiswaPage';
import UserPage from '../pages/UserPage';
import NotFoundPage from '../pages/NotFoundPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';

import { ROLES } from '../utils/role';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dosen" element={<DosenPage />} />
        <Route path="/mahasiswa" element={<MahasiswaPage />} />
        <Route
          path="/user"
          element={
            <RoleRoute allow={[ROLES.TATA_USAHA]}>
              <UserPage />
            </RoleRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
