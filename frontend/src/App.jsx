
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

// Auth
import Login from "./pages/auth/Login";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import DeveloperManagement from "./pages/admin/DeveloperManagement";
import IssueManagement from "./pages/admin/issues/IssueManagement";
import ProjectManagement from "./pages/admin/ProjectManagement";

// Developer Pages
import DeveloperDashboard from "./pages/developer/DeveloperDashboard";
import MyIssues from "./pages/developer/MyIssues";

// Shared Pages
import IssueDetails from "./pages/developer/IssueDetails";
import Notifications from "./components/common/Notifications";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>

            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/developers"
              element={<DeveloperManagement />}
            />

            <Route
              path="/admin/issues"
              element={<IssueManagement />}
            />

            <Route
              path="/admin/projects"
              element={<ProjectManagement />}
            />

          </Route>

          {/* Developer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["developer"]} />}>

            <Route
              path="/developer/dashboard"
              element={<DeveloperDashboard />}
            />

            <Route
              path="/developer/issues"
              element={<MyIssues />}
            />

          </Route>

          {/* Shared Routes - Admin and Developer */}
          <Route
            element={
              <ProtectedRoute allowedRoles={["admin", "developer"]} />
            }
          >

            <Route
              path="/issues/:id"
              element={<IssueDetails />}
            />

            <Route
              path="/notifications"
              element={<Notifications />}
            />

          </Route>

          {/* Default Route */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          {/* Invalid Routes */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
