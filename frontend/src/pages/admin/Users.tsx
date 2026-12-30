import { Alert, Button, MenuItem, Paper, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { rolesApi, usersApi } from '../../api/admin';
import type { ApiError } from '../../api/client';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import type { StaffUser } from '../../types';

const EMPTY = { name: '', email: '', password: '', role_id: '' };

export default function Users() {
  const { user: me, can } = useAuth();
  const { data: users, setData: setUsers, error, setError } = useFetch(usersApi.list);
  const { data: roles = [] } = useFetch(rolesApi.list);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function add(event: FormEvent) {
    event.preventDefault();
    setErrors({});
    setError('');
    try {
      await usersApi.create(form);
      setForm(EMPTY);
      setUsers(await usersApi.list());
    } catch (e) {
      setError((e as ApiError).message);
      setErrors((e as ApiError).fields);
    }
  }

  async function toggle(row: StaffUser) {
    setError('');
    try {
      await usersApi.setActive(row.id, !row.is_active);
      setUsers((current) => current?.map((u) => (u.id === row.id ? { ...u, is_active: !row.is_active } : u)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!users) return <PageStates error={error} />;

  const field = (name: keyof typeof EMPTY, label: string) => ({
    label,
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
    error: !!errors[name],
    helperText: errors[name],
    size: 'small' as const,
    fullWidth: true,
  });

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Users</Typography>
      {error && <Alert severity="error">{error}</Alert>}

      {can('users:edit') && (
        <Paper component="form" onSubmit={add} noValidate sx={{ p: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} alignItems="flex-start">
            <TextField {...field('name', 'Name')} />
            <TextField {...field('email', 'Email')} />
            <TextField {...field('password', 'Password')} type="password" />
            <TextField select {...field('role_id', 'Role')}>
              {roles.filter((r) => r.code !== 'CUSTOMER').map((r) => <MenuItem key={r.id} value={String(r.id)}>{r.name}</MenuItem>)}
            </TextField>
            <Button type="submit" variant="contained" sx={{ whiteSpace: 'nowrap', px: 4 }}>Add staff</Button>
          </Stack>
        </Paper>
      )}

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Active</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>{row.user_type}</TableCell>
                <TableCell>{row.role_name}</TableCell>
                <TableCell>
                  <Switch checked={row.is_active} disabled={!can('users:edit') || row.id === me?.id} onChange={() => toggle(row)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
