/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import Layout from "./components/Layout";
import BookingFlow from "./pages/client/BookingFlow";
import BookingSuccess from "./pages/client/BookingSuccess";
import BookingPending from "./pages/client/BookingPending";
import BookingFailure from "./pages/client/BookingFailure";
import ClientDashboard from "./pages/client/Dashboard";
import Profile from "./pages/client/Profile";
import AdminDashboard from "./pages/admin/Dashboard";
import ResourceManagement from "./pages/admin/ResourceManagement";
import AvailabilityPricing from "./pages/admin/Availability";
import FixedTurns from "./pages/admin/FixedTurns";
import ManualReservations from "./pages/admin/ManualReservations";
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

export default function App() {
  // Use environment variable or a fallback for development
  const clientId = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID';

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            <Route path="/" element={<Layout />}>
              <Route index element={<BookingFlow />} />
              <Route path="booking-success" element={<BookingSuccess />} />
              <Route path="booking-pending" element={<BookingPending />} />
              <Route path="booking-failure" element={<BookingFailure />} />
              <Route path="dashboard" element={<ClientDashboard />} />
              <Route path="profile" element={<Profile />} />

              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/manual-booking" element={<ManualReservations />} />
              <Route path="admin/resources" element={<ResourceManagement />} />
              <Route path="admin/availability" element={<AvailabilityPricing />} />
              {/* <Route path="admin/fixed-turns" element={<FixedTurns />} /> */}
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
