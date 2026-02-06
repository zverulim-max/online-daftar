import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { LanguageProvider } from './hooks/useLanguage';
import { QarzProvider } from './store/qarzStore';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SellerHome } from './pages/seller/SellerHome';
import { AddDebt } from './pages/seller/AddDebt';
import { ReceivePayment } from './pages/seller/ReceivePayment';
import { SearchCustomer } from './pages/seller/SearchCustomer';
import { AddCustomer } from './pages/seller/AddCustomer';
import { Categories } from './pages/seller/Categories';
import { Reports } from './pages/seller/Reports';
import { StockExpenses } from './pages/seller/StockExpenses';
import { OwnerAccounts } from './pages/owner/OwnerAccounts';
import { ProfilePage } from './pages/ProfilePage';
import { CustomerDetail } from './pages/CustomerDetail';

function App() {
  return <LanguageProvider>
      <AuthProvider>
        <QarzProvider>
          <BrowserRouter>
            <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Seller Routes */}
            <Route path="/seller" element={<Layout>
                <Navigate to="/seller/home" replace />
              </Layout>} />
            <Route path="/seller/home" element={<Layout>
                <SellerHome />
              </Layout>} />
            <Route path="/seller/add-debt" element={<Layout>
                <AddDebt />
              </Layout>} />
            <Route path="/seller/receive-payment" element={<Layout>
                <ReceivePayment />
              </Layout>} />
            <Route path="/seller/add-customer" element={<Layout>
                <AddCustomer />
              </Layout>} />
            <Route path="/seller/categories" element={<Layout>
                <Categories />
              </Layout>} />
            <Route path="/seller/reports" element={<Layout>
                <Reports />
              </Layout>} />
            <Route path="/seller/stock" element={<Layout>
                <StockExpenses />
              </Layout>} />
            <Route path="/seller/search" element={<Layout>
                <SearchCustomer />
              </Layout>} />

            {/* Owner Routes */}
            <Route path="/owner" element={<Layout>
                <Navigate to="/owner/accounts" replace />
              </Layout>} />
            <Route path="/owner/dashboard" element={<Layout>
                <Navigate to="/owner/accounts" replace />
              </Layout>} />
            <Route path="/owner/debtors" element={<Layout>
                <Navigate to="/owner/accounts" replace />
              </Layout>} />
            <Route path="/owner/sellers" element={<Layout>
                <Navigate to="/owner/accounts" replace />
              </Layout>} />
            <Route path="/owner/accounts" element={<Layout>
                <OwnerAccounts />
              </Layout>} />

            {/* Shared Routes */}
            <Route path="/profile" element={<Layout>
                <ProfilePage />
              </Layout>} />

            <Route path="/customer/:id" element={<Layout>
                <CustomerDetail />
              </Layout>} />

            {/* Default Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
        </QarzProvider>
      </AuthProvider>
    </LanguageProvider>;
}
export { App };
