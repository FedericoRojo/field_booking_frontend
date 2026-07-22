/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { TenantProvider } from './contexts/TenantContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import Notification from './components/Notification';
import Layout from "./components/Layout";
import BookingFlow from "./pages/client/BookingFlow";
import BookingSuccess from "./pages/client/BookingSuccess";
import BookingPending from "./pages/client/BookingPending";
import BookingFailure from "./pages/client/BookingFailure";
import ClientDashboard from "./pages/client/Dashboard";
import Profile from "./pages/client/Profile";
import AdminDashboard from "./pages/admin/Dashboard";
import MetricsDashboard from "./pages/admin/Metrics";
import ResourceManagement from "./pages/admin/ResourceManagement";
import AvailabilityPricing from "./pages/admin/Availability";
import ManualReservations from "./pages/admin/ManualReservations";
import PaymentSettings from "./pages/admin/PaymentSettings";
import GeneralSettings from "./pages/admin/GeneralSettings";
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import GoogleAuthRedirect from './pages/auth/GoogleAuthRedirect';

export default function App() {
  return (
    <ConfirmProvider>
      <NotificationProvider>
        <TenantProvider>
          <AuthProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth/google/success" element={<GoogleAuthRedirect />} />

              <Route path="/" element={<Layout />}>
                <Route index element={<BookingFlow />} />
                <Route path="booking-success" element={<BookingSuccess />} />
                <Route path="booking-pending" element={<BookingPending />} />
                <Route path="booking-failure" element={<BookingFailure />} />
                <Route path="dashboard" element={<ClientDashboard />} />
                <Route path="profile" element={<Profile />} />

                <Route path="admin" element={<AdminDashboard />} />
                <Route path="admin/metrics" element={<MetricsDashboard />} />
                <Route path="admin/manual-booking" element={<ManualReservations />} />
                <Route path="admin/resources" element={<ResourceManagement />} />
                <Route path="admin/availability" element={<AvailabilityPricing />} />
                <Route path="admin/payments" element={<PaymentSettings />} />
                <Route path="admin/settings" element={<GeneralSettings />} />

              </Route>
            </Routes>

            <Notification />
          </Router>
          </AuthProvider>
        </TenantProvider>
      </NotificationProvider>
    </ConfirmProvider>
  );
}
