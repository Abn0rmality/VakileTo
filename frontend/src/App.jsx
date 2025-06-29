import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import LawyerListPage from "./pages/LawyersListPage";
import LawyerPanelPage from "./pages/LawyerPanelPage";
import ClientPanelPage from "./pages/ClientPanelPage";
import Navbar from "./components/Navbar"
import HomePage from "./pages/HomePage";

function App() {
  return (
    <>
          
          <BrowserRouter>
          <Navbar />
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/lawyersListPage" element={<LawyerListPage />} />
            <Route path="/clientPanelPage" element={<ClientPanelPage />} />
            <Route path="/lawyerPanelPage" element={<LawyerPanelPage />} />
          </Routes>
          </BrowserRouter>

    </>
  );
}

export default App;
