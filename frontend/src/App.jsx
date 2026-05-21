import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./pages/components/layout/Layout";

import Dashboard from "./pages/Dashboard";
import Car from "./pages/Car";
import Slot from "./pages/Slot";
import Record from "./pages/ParkingRecord";
import Payment from "./pages/Payment";
import Report from "./pages/Reports";
import Login from "./pages/Login";

import ProtectedRoute from "./pages/components/ProtectedRoute";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
{/* Component is mounted to the DOM */}
               
                <Route path="/" element={<Login />} />

                <Route element={<ProtectedRoute />}>

                    
                    <Route path="/" element={<Layout />}>

                       
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="cars" element={<Car />} />
                        <Route path="slots" element={<Slot />} />
                        <Route path="records" element={<Record />} />
                        <Route path="payments" element={<Payment />} />
                        <Route path="reports" element={<Report />} />

                    </Route>

                </Route>

            </Routes>
        </BrowserRouter>
    );
}