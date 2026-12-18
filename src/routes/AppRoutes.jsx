import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute.jsx';

import { LandingPage } from '../pages/landing/LandingPage.jsx';
import { LoginPage } from '../pages/auth/LoginPage.jsx';
import { RegisterPage } from '../pages/auth/RegisterPage.jsx';

import { DonorDashboard } from '../pages/donor/DonorDashboard.jsx';
import { NewDonationPage } from '../pages/donor/NewDonationPage.jsx';
import { MyDonationsPage } from '../pages/donor/MyDonationsPage.jsx';
import { DonorTrackingPage } from '../pages/donor/DonorTrackingPage.jsx';
import { DonorNotificationsPage, DonorProfilePage } from '../pages/donor/DonorExtras.jsx';

import { CentreDashboard } from '../pages/centre/CentreDashboard.jsx';
import { IncomingDonationsPage } from '../pages/centre/IncomingDonationsPage.jsx';
import { InventoryPage } from '../pages/centre/InventoryPage.jsx';
import { ShelterRequestsPage } from '../pages/centre/ShelterRequestsPage.jsx';
import { AllocationsPage } from '../pages/centre/AllocationsPage.jsx';
import { CentreDeliveriesPage } from '../pages/centre/CentreDeliveriesPage.jsx';
import { DonationHistoryPage } from '../pages/centre/DonationHistoryPage.jsx';
import { CentreNotificationsPage, CentreSettingsPage } from '../pages/centre/CentreExtras.jsx';

import { ShelterDashboard } from '../pages/shelter/ShelterDashboard.jsx';
import { RequestBlanketsPage } from '../pages/shelter/RequestBlanketsPage.jsx';
import { MyRequestsPage } from '../pages/shelter/MyRequestsPage.jsx';
import { TrackDeliveriesPage } from '../pages/shelter/TrackDeliveriesPage.jsx';
import { ShelterNotificationsPage, ShelterProfilePage } from '../pages/shelter/ShelterExtras.jsx';

import { VolunteerDashboard } from '../pages/volunteer/VolunteerDashboard.jsx';
import { DonorToCentrePage } from '../pages/volunteer/DonorToCentrePage.jsx';
import { CentreToShelterPage } from '../pages/volunteer/CentreToShelterPage.jsx';
import { MyActiveDeliveriesPage } from '../pages/volunteer/MyActiveDeliveriesPage.jsx';
import { DeliveryHistoryPage } from '../pages/volunteer/DeliveryHistoryPage.jsx';
import { VolunteerNotificationsPage, VolunteerProfilePage } from '../pages/volunteer/VolunteerExtras.jsx';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Donor Routes */}
      <Route
        path="/donor/dashboard"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/new-donation"
        element={
          <ProtectedRoute allowedRole="donor">
            <NewDonationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/my-donations"
        element={
          <ProtectedRoute allowedRole="donor">
            <MyDonationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/tracking"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorTrackingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/notifications"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorNotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/donor/profile"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Collection Centre Routes */}
      <Route
        path="/centre/dashboard"
        element={
          <ProtectedRoute allowedRole="centre">
            <CentreDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/incoming-donations"
        element={
          <ProtectedRoute allowedRole="centre">
            <IncomingDonationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/inventory"
        element={
          <ProtectedRoute allowedRole="centre">
            <InventoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/shelter-requests"
        element={
          <ProtectedRoute allowedRole="centre">
            <ShelterRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/allocations"
        element={
          <ProtectedRoute allowedRole="centre">
            <AllocationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/deliveries"
        element={
          <ProtectedRoute allowedRole="centre">
            <CentreDeliveriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/history"
        element={
          <ProtectedRoute allowedRole="centre">
            <DonationHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/notifications"
        element={
          <ProtectedRoute allowedRole="centre">
            <CentreNotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/centre/settings"
        element={
          <ProtectedRoute allowedRole="centre">
            <CentreSettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Shelter Routes */}
      <Route
        path="/shelter/dashboard"
        element={
          <ProtectedRoute allowedRole="shelter">
            <ShelterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shelter/request"
        element={
          <ProtectedRoute allowedRole="shelter">
            <RequestBlanketsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shelter/my-requests"
        element={
          <ProtectedRoute allowedRole="shelter">
            <MyRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shelter/track-deliveries"
        element={
          <ProtectedRoute allowedRole="shelter">
            <TrackDeliveriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shelter/notifications"
        element={
          <ProtectedRoute allowedRole="shelter">
            <ShelterNotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/shelter/profile"
        element={
          <ProtectedRoute allowedRole="shelter">
            <ShelterProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Volunteer Routes */}
      <Route
        path="/volunteer/dashboard"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <VolunteerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/donor-to-centre"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <DonorToCentrePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/centre-to-shelter"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <CentreToShelterPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/active-deliveries"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <MyActiveDeliveriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/history"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <DeliveryHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/notifications"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <VolunteerNotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteer/profile"
        element={
          <ProtectedRoute allowedRole="volunteer">
            <VolunteerProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
