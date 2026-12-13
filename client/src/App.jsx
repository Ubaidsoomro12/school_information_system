
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./auth/login.jsx";

import SuperAdminDashboard from "./pages/SuperAdminDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import HRMSDashboard from "./pages/HRMSDashboard.jsx";
import LMSDashboard from "./pages/LMSDashboard.jsx";
import TeacherDashboard from "./pages/TeacherDashboard.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import ParentDashboard from "./pages/ParentDashboard.jsx";
import AccountFinanceDashboard from "./pages/AccountFinanceDashboard.jsx";
import AdministrationDashboard from "./pages/AdministrationDashboard.jsx";
import LibraryDashboard from "./pages/LibraryDashboard.jsx";
import TransportDashboard from "./pages/TransportDashboard.jsx";
import ExaminationDashboard from "./pages/ExaminationDashboard.jsx";
import InventoryDashboard from "./pages/InventoryDashboard.jsx";
import HostelDashboard from "./pages/HostelDashboard.jsx";
import SportsDashboard from "./pages/SportsDashboard.jsx";
import EventsDashboard from "./pages/EventsDashboard.jsx";
import MaintenanceDashboard from "./pages/MaintenanceDashboard.jsx";

import "./App.css";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* Single Login Page */}
                    <Route path="/login" element={<Login />} />

                    {/* Role-protected dashboards */}

                    <Route path="/super-admin/dashboard" element={
                        <ProtectedRoute allowedRoleId={1}>
                            <SuperAdminDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/admin/dashboard" element={
                        <ProtectedRoute allowedRoleId={2}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/hrms/dashboard" element={
                        <ProtectedRoute allowedRoleId={3}>
                            <HRMSDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/lms/dashboard" element={
                        <ProtectedRoute allowedRoleId={5}>
                            <LMSDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/teacher/dashboard" element={
                        <ProtectedRoute allowedRoleId={6}>
                            <TeacherDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/student/dashboard" element={
                        <ProtectedRoute allowedRoleId={7}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/parent/dashboard" element={
                        <ProtectedRoute allowedRoleId={8}>
                            <ParentDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/account-finance/dashboard" element={
                        <ProtectedRoute allowedRoleId={9}>
                            <AccountFinanceDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/administration/dashboard" element={
                        <ProtectedRoute allowedRoleId={10}>
                            <AdministrationDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/library/dashboard" element={
                        <ProtectedRoute allowedRoleId={11}>
                            <LibraryDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/transport/dashboard" element={
                        <ProtectedRoute allowedRoleId={12}>
                            <TransportDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/examination/dashboard" element={
                        <ProtectedRoute allowedRoleId={13}>
                            <ExaminationDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/inventory/dashboard" element={
                        <ProtectedRoute allowedRoleId={14}>
                            <InventoryDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/hostel/dashboard" element={
                        <ProtectedRoute allowedRoleId={15}>
                            <HostelDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/sports/dashboard" element={
                        <ProtectedRoute allowedRoleId={17}>
                            <SportsDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/events/dashboard" element={
                        <ProtectedRoute allowedRoleId={18}>
                            <EventsDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/maintenance/dashboard" element={
                        <ProtectedRoute allowedRoleId={19}>
                            <MaintenanceDashboard />
                        </ProtectedRoute>
                    } />

                    {/* Default route */}
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    {/* Unknown routes */}
                    <Route path="*" element={<Navigate to="/login" replace />} />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
