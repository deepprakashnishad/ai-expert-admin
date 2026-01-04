import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import TenantsList from './pages/Tenants';
import TenantDetail from './pages/Tenants/[id]';
import AuditPage from './pages/Audit';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/tenants" replace />} />
          
          <Route element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route path="/tenants" element={<TenantsList />} />
            <Route path="/tenants/:id" element={<TenantDetail />} />
            <Route path="/audit" element={<AuditPage />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;