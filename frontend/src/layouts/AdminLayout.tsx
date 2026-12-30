import { AppBar, Box, Button, Drawer, List, ListItemButton, ListItemText, Toolbar, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import NotificationBell from '../components/NotificationBell';
import PageStates from '../components/PageStates';
import { useAuth } from '../context/AuthContext';
import { adminMenu } from '../routes/adminMenu';

const WIDTH = 220;

export default function AdminLayout() {
  const { user, loading, signOut, can } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false); // the menu on small screens
  const [confirming, setConfirming] = useState(false); // logout question

  if (loading) return <PageStates error="" />;
  // Only signed-in staff can see admin pages.
  if (user?.user_type !== 'ADMIN') return <Navigate to="/admin/login" replace />;

  // Left side menu: only the modules this role can view.
  const menu = (
    <>
      <Toolbar>
        <Typography variant="h6" color="primary" fontWeight={700}>ShopNest Admin</Typography>
      </Toolbar>
      <List>
        {adminMenu.filter((item) => can(item.permission)).map((item) => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={`/admin/${item.path}`}
            selected={pathname.startsWith(`/admin/${item.path}`)}
            onClick={() => setOpen(false)}
          >
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </>
  );
  const paper = { '& .MuiDrawer-paper': { width: WIDTH } };

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Big screens: the sidebar is always open. Small screens: opened by the Menu button. */}
      <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, width: WIDTH, flexShrink: 0, ...paper }}>
        {menu}
      </Drawer>
      <Drawer open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' }, ...paper }}>
        {menu}
      </Drawer>

      <Box flexGrow={1} minWidth={0}>
        <AppBar position="sticky">
          <Toolbar>
            <Button color="inherit" onClick={() => setOpen(true)} sx={{ display: { md: 'none' } }}>☰ Menu</Button>
            <Box flexGrow={1} />
            <NotificationBell />
            <Button color="inherit" component={Link} to="/">View store</Button>
            <Button color="inherit" onClick={() => setConfirming(true)}>Logout ({user.role_name})</Button>
          </Toolbar>
        </AppBar>
        <ConfirmDialog
          open={confirming}
          message="Do you want to logout?"
          confirmLabel="Logout"
          onCancel={() => setConfirming(false)}
          onConfirm={signOut}
        />
        <Box component="main" sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
