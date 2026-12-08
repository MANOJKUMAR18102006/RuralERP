import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { OrderDetailsPage } from './pages/orders/OrderDetailsPage';
import { CustomersPage } from './pages/orders/CustomersPage';
import { ProductsPage } from './pages/products/ProductsPage';
import { ProductDetailsPage } from './pages/products/ProductDetailsPage';
import { InventoryPage } from './pages/inventory/InventoryPage';
import { MaterialDetailsPage } from './pages/inventory/MaterialDetailsPage';
import { StockTransactionsPage } from './pages/inventory/StockTransactionsPage';
import { ProcurementPage } from './pages/procurement/ProcurementPage';
import { PurchaseOrderDetailsPage } from './pages/procurement/PurchaseOrderDetailsPage';
import { SuppliersPage } from './pages/procurement/SuppliersPage';
import { ProductionPage } from './pages/production/ProductionPage';
import { QualityPage } from './pages/quality/QualityPage';
import { ArtisansPage } from './pages/artisans/ArtisansPage';
import { ArtisanDashboardPage } from './pages/artisans/ArtisanDashboardPage';
import { AttendancePage } from './pages/attendance/AttendancePage';
import { FinancePage } from './pages/finance/FinancePage';
import { AIIntelligencePage } from './pages/ai/AIIntelligencePage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { ProfilePage } from './pages/settings/ProfilePage';
import { UsersManagementPage } from './pages/settings/UsersManagementPage';
import { AuditLogsPage } from './pages/settings/AuditLogsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailsPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:id" element={<ProductDetailsPage />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="inventory/transactions" element={<StockTransactionsPage />} />
            <Route path="inventory/:id" element={<MaterialDetailsPage />} />
            <Route path="procurement" element={<ProcurementPage />} />
            <Route path="procurement/:id" element={<PurchaseOrderDetailsPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="production" element={<ProductionPage />} />
            <Route path="quality" element={<QualityPage />} />
            <Route path="artisans" element={<ArtisansPage />} />
            <Route
              path="artisan-dashboard"
              element={
                <ProtectedRoute allowedRoles={['ARTISAN']}>
                  <ArtisanDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="ai" element={<AIIntelligencePage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={['CLUSTER_ADMIN']}>
                  <UsersManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="audit-logs"
              element={
                <ProtectedRoute allowedRoles={['CLUSTER_ADMIN']}>
                  <AuditLogsPage />
                </ProtectedRoute>
              }
            />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
