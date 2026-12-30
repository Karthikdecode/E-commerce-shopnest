import { Avatar, Box, Button, Divider, Menu, MenuItem, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from './ConfirmDialog';

/** Top right corner: the customer's name. Click it for My profile, My orders and Logout. */
export default function AccountMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [confirming, setConfirming] = useState(false);
  if (!user) return null;

  function go(path: string) {
    setAnchor(null);
    navigate(path);
  }

  function logout() {
    setConfirming(false);
    signOut();
    navigate('/');
  }

  return (
    <>
      <Button color="inherit" onClick={(e) => setAnchor(e.currentTarget)} sx={{ ml: 1 }}>
        <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'secondary.main' }}>{user.name[0]?.toUpperCase()}</Avatar>
        {user.name} ▾
      </Button>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 220 } } }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography fontWeight={700}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">{user.email}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => go('/')}>Home</MenuItem>
        {user.user_type === 'CUSTOMER' && <MenuItem onClick={() => go('/profile')}>My profile</MenuItem>}
        {user.user_type === 'CUSTOMER' && <MenuItem onClick={() => go('/orders')}>My orders</MenuItem>}
        {user.user_type === 'ADMIN' && <MenuItem onClick={() => go('/admin')}>Dashboard</MenuItem>}
        <Divider />
        <MenuItem onClick={() => { setAnchor(null); setConfirming(true); }} sx={{ color: 'error.main' }}>Logout</MenuItem>
      </Menu>
      <ConfirmDialog
        open={confirming}
        message="Do you want to logout?"
        confirmLabel="Logout"
        onCancel={() => setConfirming(false)}
        onConfirm={logout}
      />
    </>
  );
}
