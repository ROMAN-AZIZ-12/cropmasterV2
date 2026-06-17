import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';

// Lazy load pages
const SignupFarmer = lazy(() => import('./pages/auth/SignupFarmer'));
const SignupOwner = lazy(() => import('./pages/auth/SignupOwner'));
const SignupBuyer = lazy(() => import('./pages/auth/SignupBuyer'));
const FarmerHome = lazy(() => import('./pages/farmer/FarmerHome'));
const OwnerHome = lazy(() => import('./pages/owner/OwnerHome'));
const BuyerHome = lazy(() => import('./pages/buyer/BuyerHome'));

// Farmer feature pages
const Weather = lazy(() => import('./pages/farmer/Weather'));
const Soil = lazy(() => import('./pages/farmer/Soil'));
const ReportDisease = lazy(() => import('./pages/farmer/ReportDisease'));
const UseChemical = lazy(() => import('./pages/farmer/UseChemical'));
const UseMachine = lazy(() => import('./pages/farmer/UseMachine'));
const Irrigation = lazy(() => import('./pages/farmer/Irrigation'));
const Harvest = lazy(() => import('./pages/farmer/Harvest'));
const Storage = lazy(() => import('./pages/farmer/Storage'));

const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="spinner"></div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route
            path="/signupfarmer"
            element={
              <Suspense fallback={<LoadingSpinner />}>
                <SignupFarmer />
              </Suspense>
            }
          />
          <Route
            path="/signupowner"
            element={
              <Suspense fallback={<LoadingSpinner />}>
                <SignupOwner />
              </Suspense>
            }
          />
          <Route
            path="/signupbuyer"
            element={
              <Suspense fallback={<LoadingSpinner />}>
                <SignupBuyer />
              </Suspense>
            }
          />

          {/* Farmer Routes */}
          <Route
            path="/farmerhome"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <FarmerHome />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Farmer Feature Routes */}
          <Route
            path="/farmerhome/weather"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Weather />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/soil"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Soil />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/reportdisease"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ReportDisease />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/usechemical"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <UseChemical />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/usemachine"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <UseMachine />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/irrigation"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Irrigation />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/harvest"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Harvest />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmerhome/storage"
            element={
              <ProtectedRoute allowedTypes={['farmer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Storage />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Owner Routes */}
          <Route
            path="/ownerhome"
            element={
              <ProtectedRoute allowedTypes={['owner']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <OwnerHome />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Buyer Routes */}
          <Route
            path="/buyer/home"
            element={
              <ProtectedRoute allowedTypes={['buyer']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <BuyerHome />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
