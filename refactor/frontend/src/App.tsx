import type { ReactElement } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Homepage from "./pages/Homepage";
import FlavorsPage from "./pages/FlavorsPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";

function ProtectedRoute({ element }: { element: ReactElement }) {
    const userId = localStorage.getItem("userId");
    return userId ? element : <Navigate to="/login" />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/flavors" element={<ProtectedRoute element={<FlavorsPage />} />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/order-history" element={<ProtectedRoute element={<OrderHistoryPage />} />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;