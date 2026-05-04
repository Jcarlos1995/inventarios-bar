import { Routes, Route, Navigate } from 'react-router-dom';
import { useIsAuthenticated } from './store/authStore';
import { RoleRoute } from './components/routes/RoleRoute';

// Layouts
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';

// Pages - Auth
import { LoginPage } from './pages/auth/LoginPage';

// Pages - Dashboard
import { DashboardPage } from './pages/DashboardPage';

// Pages - Módulos
import { ProductsPage } from './pages/products/ProductsPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { SalesPage } from './pages/sales/SalesPage';
import { SuppliersPage } from './pages/suppliers/SuppliersPage';
import { UsersPage } from './pages/users/UsersPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { DesignSkillsPage } from './pages/design/DesignSkillsPage';

function PrivateRoute({ children }) {
  const isAuthenticated = useIsAuthenticated();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route path="/" element={<RoleRoute path="/"><DashboardPage /></RoleRoute>} />
        <Route path="/products" element={<RoleRoute path="/products"><ProductsPage /></RoleRoute>} />
        <Route path="/inventory" element={<RoleRoute path="/inventory"><InventoryPage /></RoleRoute>} />
        <Route path="/sales" element={<RoleRoute path="/sales"><SalesPage /></RoleRoute>} />
        <Route path="/suppliers" element={<RoleRoute path="/suppliers"><SuppliersPage /></RoleRoute>} />
        <Route path="/users" element={<RoleRoute path="/users"><UsersPage /></RoleRoute>} />
        <Route path="/reports" element={<RoleRoute path="/reports"><ReportsPage /></RoleRoute>} />
        <Route path="/design-skills" element={<RoleRoute path="/design-skills"><DesignSkillsPage /></RoleRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
