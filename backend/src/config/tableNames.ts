import { config } from './index.js';

const s = config.db.schema;

// Full table names (schema.table) used in the SQL queries.
export const T = {
  masterdata: `${s}.masterdata`,
  roles: `${s}.roles`,
  permissions: `${s}.permissions`,
  rolePermissions: `${s}.role_permissions`,
  users: `${s}.users`,
  brands: `${s}.brands`,
  categories: `${s}.categories`,
  products: `${s}.products`,
  orders: `${s}.orders`,
  notifications: `${s}.notifications`,
};
