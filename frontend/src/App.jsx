import "./index.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import LawyerListPage from "./pages/LawyersListPage";
import LawyerPanelPage from "./pages/LawyerPanelPage";
import ClientPanelPage from "./pages/ClientPanelPage";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

function AppLayout() {
  const location = useLocation();
  const hideHeaderFooter = location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      {!hideHeaderFooter && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/lawyersListPage" element={<LawyerListPage />} />
        <Route path="/clientPanelPage" element={<ClientPanelPage />} />
        <Route path="/lawyerPanelPage" element={<LawyerPanelPage />} />
      </Routes>
      {!hideHeaderFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
