import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { brandsApi, categoriesApi } from '../api/lookups';
import LookupManager from '../components/LookupManager';
import { useAuth } from '../context/AuthContext';
import AdminLayout from '../layouts/AdminLayout';
import StoreLayout from '../layouts/StoreLayout';
import Orders from '../pages/admin/Orders';
import Masterdata from '../pages/admin/Masterdata';
import ProductForm from '../pages/admin/ProductForm';
import Products from '../pages/admin/Products';
import Roles from '../pages/admin/Roles';
import Users from '../pages/admin/Users';
import Login from '../pages/auth/Login';
import Cart from '../pages/store/Cart';
import Checkout from '../pages/store/Checkout';
import MyOrders from '../pages/store/MyOrders';
import Profile from '../pages/store/Profile';
import NotFound from '../pages/store/NotFound';
import ProductDetail from '../pages/store/ProductDetail';
import Shop from '../pages/store/Shop';
import { adminMenu } from './adminMenu';
import RequirePermission from './RequirePermission';

/** Opens the first admin page this role is allowed to see. */
function AdminHome() {
  const { can } = useAuth();
  const first = adminMenu.find((item) => can(item.permission));
  return first ? <Navigate to={first.path} replace /> : <>No pages are assigned to your role.</>;
}

const guard = (permission: string, page: ReactNode) => <RequirePermission permission={permission}>{page}</RequirePermission>;

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer pages */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/login" element={<Login key="customer" mode="customer" />} />
        <Route path="/register" element={<Login key="register" mode="register" />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin pages */}
      <Route path="/admin/login" element={<Login key="admin" mode="admin" />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminHome />} />
        <Route path="orders" element={guard('orders:view', <Orders />)} />
        <Route path="products" element={guard('products:view', <Products />)} />
        <Route path="products/new" element={guard('products:create', <ProductForm key="new" />)} />
        <Route path="products/:id/edit" element={guard('products:edit', <ProductForm key="edit" />)} />
        <Route path="brands" element={guard('brands:view', <LookupManager key="brands" title="Brands" module="brands" api={brandsApi} />)} />
        <Route path="categories" element={guard('categories:view', <LookupManager key="categories" title="Categories" module="categories" api={categoriesApi} withParent />)} />
        <Route path="masterdata" element={guard('masterdata:view', <Masterdata />)} />
        <Route path="users" element={guard('users:view', <Users />)} />
        <Route path="roles" element={guard('roles:view', <Roles />)} />
      </Route>
    </Routes>
  );
}
