
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./auth/login.jsx";

import SuperAdminDashboard from "./pages/SuperAdminDashboard.jsx";
import SchoolManagement from "./pages/super_admin/SchoolManagement.jsx";

import AdminDashboard from "./pages/AdminDashboard.jsx";
import PeopleManagement from "./pages/admin/PeopleManagement.jsx";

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

import UserProfile from "./components/dashboard/userprofile.jsx";

import "./App.css";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>

                    {/* Single Login Page */}
                    <Route path="/login" element={<Login />} />

                    {/* Role-protected dashboards */}

                    {/* Super Admin Portal */}
                    <Route
                        path="/super-admin/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={1}>
                                <SuperAdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Super Admin School Management */}
                    <Route
                        path="/super-admin/school-management"
                        element={
                            <ProtectedRoute allowedRoleId={1}>
                                <SchoolManagement />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Portal */}
                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={2}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin People Management */}
                    <Route
                        path="/admin/students"
                        element={
                            <ProtectedRoute allowedRoleId={2}>
                                <PeopleManagement kindKey="students" />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/teachers"
                        element={
                            <ProtectedRoute allowedRoleId={2}>
                                <PeopleManagement kindKey="teachers" />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/staff"
                        element={
                            <ProtectedRoute allowedRoleId={2}>
                                <PeopleManagement kindKey="staff" />
                            </ProtectedRoute>
                        }
                    />

                    {/* HRMS Portal */}
                    <Route
                        path="/hrms/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={3}>
                                <HRMSDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* LMS Portal */}
                    <Route
                        path="/lms/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={5}>
                                <LMSDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Teacher Portal */}
                    <Route
                        path="/teacher/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={6}>
                                <TeacherDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Student Portal */}
                    <Route
                        path="/student/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={7}>
                                <StudentDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Parent Portal */}
                    <Route
                        path="/parent/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={8}>
                                <ParentDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Account & Finance Portal */}
                    <Route
                        path="/account-finance/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={9}>
                                <AccountFinanceDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Administration Portal */}
                    <Route
                        path="/administration/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={10}>
                                <AdministrationDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Library Portal */}
                    <Route
                        path="/library/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={11}>
                                <LibraryDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Transport Portal */}
                    <Route
                        path="/transport/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={12}>
                                <TransportDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Examination Portal */}
                    <Route
                        path="/examination/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={13}>
                                <ExaminationDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Inventory Portal */}
                    <Route
                        path="/inventory/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={14}>
                                <InventoryDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Hostel Portal */}
                    <Route
                        path="/hostel/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={15}>
                                <HostelDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Sports Portal */}
                    <Route
                        path="/sports/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={17}>
                                <SportsDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Events Portal */}
                    <Route
                        path="/events/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={18}>
                                <EventsDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Maintenance Portal */}
                    <Route
                        path="/maintenance/dashboard"
                        element={
                            <ProtectedRoute allowedRoleId={19}>
                                <MaintenanceDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Shared Profile Page - Available to Every Authenticated Role */}
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <UserProfile />
                            </ProtectedRoute>
                        }
                    />

                    {/* Default route */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    {/* Unknown routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
