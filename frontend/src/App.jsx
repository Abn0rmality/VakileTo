import "./index.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LawyersListPage from "./pages/LawyersListPage";
import LawyerProfilePage from "./pages/LawyerProfilePage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { UserProvider } from "./components/UserContext";
import RegisterPage from "./pages/RegisterPage";
import OtpConfirmPage from "./pages/OtpConfirmPage";

function AppLayout() {
  const location = useLocation();
  const hideHeaderFooter = location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      {!hideHeaderFooter && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lawyers" element={<LawyersListPage />} />
        <Route path="/lawyer/:id" element={<LawyerProfilePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/otp-confirm" element={<OtpConfirmPage />} />
      </Routes>
      {!hideHeaderFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <AppLayout />
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
