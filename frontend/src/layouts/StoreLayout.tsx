import { AppBar, Badge, Button, Container, Toolbar, Typography } from '@mui/material';
import { Link, Outlet } from 'react-router-dom';
import AccountMenu from '../components/AccountMenu';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function StoreLayout() {
  const { user } = useAuth();
  const { count } = useCart();

  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, color: 'inherit', fontWeight: 700, textDecoration: 'none' }}>
            ShopNest
          </Typography>
          {user?.user_type !== 'ADMIN' && (
            <Button color="inherit" component={Link} to="/cart">
              <Badge badgeContent={count} color="secondary" sx={{ pr: 1 }}>Cart</Badge>
            </Button>
          )}
          {/* Signed in: account menu in the right corner. Otherwise: login buttons. */}
          {user ? (
            <AccountMenu />
          ) : (
            <>
              <Button color="inherit" component={Link} to="/login">Login</Button>
              <Button color="inherit" component={Link} to="/admin/login">Admin</Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 3 }}>
        <Outlet />
      </Container>
    </>
  );
}
