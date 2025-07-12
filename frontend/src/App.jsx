import "./index.css";
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { UserProvider, useUser } from "./components/UserContext";
import { ProtectedUserRoute, ProtectedLawyerRoute } from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import { LoadingProvider } from "./contexts/LoadingContext";
import GlobalLoading from "./components/GlobalLoading";

// Lazy loading برای صفحات
const HomePage = lazy(() => import("./pages/HomePage"));
const LawyersListPage = lazy(() => import("./pages/LawyersListPage"));
const LawyerProfilePage = lazy(() => import("./pages/LawyerProfilePage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const OtpConfirmPage = lazy(() => import("./pages/OtpConfirmPage"));
const LawyerAccountPage = lazy(() => import("./pages/LawyerAccountPage"));
const UserAccountPage = lazy(() => import("./pages/UserAccountPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));

function ProfileRouter() {
  const user = useUser();
  if (user.is_lawyer) return <LawyerAccountPage />;
  return <UserAccountPage />;
}

function AppLayout() {
  const location = useLocation();
  const hideHeaderFooter = location.pathname === "/register" || location.pathname === "/otp-confirm";

  return (
    <>
      {!hideHeaderFooter && <Navbar />}
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">در حال بارگذاری...</p>
          </div>
        </div>
      }>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lawyers" element={<LawyersListPage />} />
          <Route path="/lawyer/:id" element={<LawyerProfilePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/otp-confirm" element={<OtpConfirmPage />} />
          <Route path="/panel/profile" element={<ProfileRouter />} />
          <Route path="/panel/user/profile" element={
            <ProtectedUserRoute>
              <UserAccountPage />
            </ProtectedUserRoute>
          } />
          <Route path="/panel/lawyer/profile" element={
            <ProtectedLawyerRoute>
              <LawyerAccountPage />
            </ProtectedLawyerRoute>
          } />
        </Routes>
      </Suspense>
      {!hideHeaderFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LoadingProvider>
        <BrowserRouter>
          <UserProvider>
            <AppLayout />
            <GlobalLoading />
          </UserProvider>
        </BrowserRouter>
      </LoadingProvider>
    </ErrorBoundary>
  );
}

export default App;
