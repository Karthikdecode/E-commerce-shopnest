import { Badge, Button, Menu, MenuItem, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { notificationsApi } from '../api/shop';
import type { Notification } from '../types';

/** Admin alerts: new product, new order, out of stock. Checked every 10 seconds. */
export default function NotificationBell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [items, setItems] = useState<Notification[]>([]);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const load = () => notificationsApi.list().then(setItems).catch(() => {});
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  // Opening a page means its alerts are seen (also alerts that arrive while you are on it).
  useEffect(() => {
    if (!items.some((n) => !n.is_read && n.link === pathname)) return;
    notificationsApi
      .readAll(pathname)
      .then(() => setItems((current) => current.map((n) => (n.link === pathname ? { ...n, is_read: true } : n))))
      .catch(() => {});
  }, [pathname, items]);

  const unread = items.filter((n) => !n.is_read).length;

  async function markAllRead() {
    await notificationsApi.readAll();
    setItems(items.map((n) => ({ ...n, is_read: true })));
  }

  return (
    <>
      <Button color="inherit" onClick={(e) => setAnchor(e.currentTarget)}>
        <Badge badgeContent={unread} color="secondary" sx={{ pr: 1 }}>🔔 Alerts</Badge>
      </Button>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { width: 340, maxHeight: 420 } } }}>
        {unread > 0 && <MenuItem onClick={markAllRead}><Typography color="primary">Mark all as read</Typography></MenuItem>}
        {!items.length && <MenuItem disabled>No notifications</MenuItem>}
        {items.map((n) => (
          <MenuItem key={n.id} sx={{ whiteSpace: 'normal', display: 'block' }} onClick={() => { setAnchor(null); navigate(n.link); }}>
            <Typography variant="body2" fontWeight={n.is_read ? 400 : 700}>{n.message}</Typography>
            <Typography variant="caption" color="text.secondary">{new Date(n.created_at).toLocaleString('en-IN')}</Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
