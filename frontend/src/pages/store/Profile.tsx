import { Alert, Avatar, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { authApi } from '../../api/auth';
import type { ApiError } from '../../api/client';
import { ordersApi } from '../../api/shop';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import type { User } from '../../types';

export default function Profile() {
  const { user, loading } = useAuth();
  if (loading) return <PageStates error="" />;
  if (user?.user_type !== 'CUSTOMER') return <Navigate to="/login" state={{ from: '/profile' }} replace />;
  return <Details user={user} />;
}

/** Personal details of the signed-in customer. Only mobile, address and pincode can be changed. */
function Details({ user }: { user: User }) {
  const { reload } = useAuth();
  const { data: orders } = useFetch(ordersApi.mine);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ mobile: '', address: '', pincode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function startEdit() {
    setForm({ mobile: user.mobile ?? '', address: user.address ?? '', pincode: user.pincode ?? '' });
    setErrors({});
    setMessage(null);
    setEditing(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setErrors({});
    setMessage(null);
    try {
      await authApi.updateProfile(form);
      await reload();
      setEditing(false);
      setMessage({ type: 'success', text: 'Profile saved' });
    } catch (e) {
      setErrors((e as ApiError).fields);
      setMessage({ type: 'error', text: (e as ApiError).message });
    }
  }

  const field = (name: keyof typeof form, label: string) => ({
    label,
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
    error: !!errors[name],
    helperText: errors[name],
    fullWidth: true,
  });

  const row = (label: string, value: string | null) => (
    <Stack direction="row" spacing={2}>
      <Typography color="text.secondary" sx={{ width: 130, flexShrink: 0 }}>{label}</Typography>
      <Typography>{value || 'Not added'}</Typography>
    </Stack>
  );

  return (
    <Stack spacing={2} maxWidth={600} mx="auto">
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 28 }}>{user.name[0]?.toUpperCase()}</Avatar>
          <div>
            <Typography variant="h6">{user.name}</Typography>
            <Typography color="text.secondary">{user.email}</Typography>
            <Typography variant="body2" color="text.secondary">
              Member since {new Date(user.created_at).toLocaleDateString('en-IN')}
            </Typography>
          </div>
        </Stack>
        <Button component={Link} to="/orders" sx={{ mt: 1 }}>My orders{orders ? ` (${orders.length})` : ''}</Button>
      </Paper>

      <Paper component="form" onSubmit={save} noValidate sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Personal details</Typography>
            {!editing && <Button variant="outlined" onClick={startEdit}>Edit</Button>}
          </Stack>
          {message && <Alert severity={message.type}>{message.text}</Alert>}

          {editing ? (
            <>
              <TextField {...field('mobile', 'Mobile number')} />
              <TextField {...field('address', 'Address')} multiline rows={2} />
              <TextField {...field('pincode', 'Pincode')} />
              <Stack direction="row" spacing={1}>
                <Button type="submit" variant="contained">Save</Button>
                <Button onClick={() => { setEditing(false); setMessage(null); }}>Cancel</Button>
              </Stack>
            </>
          ) : (
            <>
              {row('Full name', user.name)}
              {row('Email', user.email)}
              {row('Mobile number', user.mobile)}
              {row('Address', user.address)}
              {row('Pincode', user.pincode)}
            </>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
