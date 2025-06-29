import './index.css'
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import LawyerListPage from './pages/LawyersListPage';

function App() {
  
  return (
    <>
      <BrowserRouter>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/lawyersListPage" element={<LawyerListPage />} />
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
