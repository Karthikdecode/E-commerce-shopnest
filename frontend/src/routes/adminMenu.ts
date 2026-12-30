/** Admin menu. A link is shown only when the role has the permission. */
export const adminMenu = [
  { path: 'orders', label: 'Orders', permission: 'orders:view' },
  { path: 'products', label: 'Products', permission: 'products:view' },
  { path: 'brands', label: 'Brands', permission: 'brands:view' },
  { path: 'categories', label: 'Categories', permission: 'categories:view' },
  { path: 'masterdata', label: 'Master data', permission: 'masterdata:view' },
  { path: 'users', label: 'Users', permission: 'users:view' },
  { path: 'roles', label: 'Roles', permission: 'roles:view' },
];
