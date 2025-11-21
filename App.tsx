
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AuthProvider } from './context/AuthContext';
import { CmsProvider } from './context/CmsContext';
import { OrderProvider } from './context/OrderContext';
import { SettingsProvider } from './context/SettingsContext';
import { LanguageProvider } from './context/LanguageContext';
import { ProductProvider } from './context/ProductContext';
import { ShopProvider } from './context/ShopContext'; // Import ShopProvider
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import Header from './components/Header';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import CursorEffect from './components/CursorEffect'; // Import CursorEffect
import CategoryPage from './pages/CategoryPage';
import WishlistPage from './pages/WishlistPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import UserDashboardLayout from './pages/user/UserDashboardLayout';
import ProfilePage from './pages/user/ProfilePage';
import OrdersPage from './pages/user/OrdersPage';
import AddressesPage from './pages/user/AddressesPage';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import UserProtectedRoute from './components/UserProtectedRoute';
import OrderSuccessPage from './pages/OrderSuccessPage';
import Toast from './components/Toast';
import DashboardHomePage from './pages/user/DashboardHomePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import SearchPage from './pages/SearchPage';

// Admin Imports
import AdminLayout from './admin/components/AdminLayout';
import DashboardPage from './admin/dashboard/DashboardPage';
import UsersListPage from './admin/users/UsersListPage';
import UserEditPage from './admin/users/UserEditPage';
import ProductsListPage from './admin/products/ProductsListPage';
import ProductEditPage from './admin/products/ProductEditPage';
import OrdersListPage from './admin/orders/OrdersListPage';
import OrderDetailsPage from './admin/orders/OrderDetailsPage';
import FinancePage from './admin/finance/FinancePage';
import InventoryPage from './admin/inventory/InventoryPage';
import MarketingPage from './admin/marketing/MarketingPage';
import ChatbotAdminPage from './admin/chatbot/ChatbotAdminPage';
import ChatbotTrainingPage from './admin/chatbot/ChatbotTrainingPage';
import CmsPage from './admin/cms/CmsPage';
import SettingsPage from './admin/settings/SettingsPage';
import TrafficPage from './admin/logs/TrafficPage';
import UserActivityPage from './admin/logs/UserActivityPage';
import AdminActivityPage from './admin/logs/AdminActivityPage';
import SecurityPage from './admin/logs/SecurityPage';
import AdminLoginPage from './pages/AdminLoginPage';
import CategoriesPage from './admin/categories/CategoriesPage';
import ShippingPage from './admin/shipping/ShippingPage';
import ReviewsPage from './admin/reviews/ReviewsPage';
import DevelopersPage from './admin/developers/DevelopersPage';


function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <ProductProvider> 
            <ShopProvider>
              <CartProvider>
                <WishlistProvider>
                  <OrderProvider>
                    <SettingsProvider>
                      <CmsProvider>
                        <Routes>
                          {/* Public Admin Login Route */}
                          <Route path="/admin/login" element={<AdminLoginPage />} />

                          {/* Protected Admin Routes */}
                          <Route path="/admin/*" element={
                            <AdminProtectedRoute>
                              <Routes>
                                <Route path="/" element={<AdminLayout />}>
                                  <Route index element={<DashboardPage />} />
                                  <Route path="dashboard" element={<DashboardPage />} />
                                  <Route path="users" element={<UsersListPage />} />
                                  <Route path="users/edit/:userId" element={<UserEditPage />} />
                                  <Route path="products" element={<ProductsListPage />} />
                                  <Route path="products/edit/:productId" element={<ProductEditPage />} />
                                  <Route path="orders" element={<OrdersListPage />} />
                                  <Route path="orders/:orderId" element={<OrderDetailsPage />} />
                                  <Route path="inventory" element={<InventoryPage />} />
                                  <Route path="categories" element={<CategoriesPage />} />
                                  <Route path="finance" element={<FinancePage />} />
                                  <Route path="shipping" element={<ShippingPage />} />
                                  <Route path="marketing" element={<MarketingPage />} />
                                  <Route path="reviews" element={<ReviewsPage />} />
                                  <Route path="logs/traffic" element={<TrafficPage />} />
                                  <Route path="logs/user-activity" element={<UserActivityPage />} />
                                  <Route path="logs/admin-activity" element={<AdminActivityPage />} />
                                  <Route path="logs/security" element={<SecurityPage />} />
                                  <Route path="chatbot" element={<ChatbotAdminPage />} />
                                  <Route path="chatbot/training" element={<ChatbotTrainingPage />} />
                                  <Route path="cms" element={<CmsPage />} />
                                  <Route path="settings" element={<SettingsPage />} />
                                  <Route path="developers" element={<DevelopersPage />} />
                                </Route>
                              </Routes>
                            </AdminProtectedRoute>
                          } />

                          {/* User Facing Routes */}
                          <Route path="/*" element={<UserLayout />} />

                        </Routes>
                      </CmsProvider>
                    </SettingsProvider>
                  </OrderProvider>
                </WishlistProvider>
              </CartProvider>
            </ShopProvider>
          </ProductProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

// A layout for user-facing pages to keep the Header/Footer structure
const UserLayout = () => (
  <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300">
    <Header />
    <Toast />
    <CursorEffect />
    <main className="flex-grow">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/category/:category" element={<CategoryPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/:query" element={<SearchPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/track-order/:orderId" element={<OrderTrackingPage />} />
        <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
        <Route path="/dashboard/*" element={
          <UserProtectedRoute>
            <Routes>
              <Route path="/" element={<UserDashboardLayout />}>
                <Route index element={<DashboardHomePage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="addresses" element={<AddressesPage />} />
              </Route>
            </Routes>
          </UserProtectedRoute>
        } />
      </Routes>
    </main>
    <Footer />
    <Chatbot />
  </div>
);


export default App;
