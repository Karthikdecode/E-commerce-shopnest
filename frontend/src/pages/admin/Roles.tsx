import { Alert, Button, Checkbox, FormControlLabel, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { rolesApi } from '../../api/admin';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';

/** Tick which permissions a role has. */
export default function Roles() {
  const { can } = useAuth();
  const { data, error } = useFetch(() => Promise.all([rolesApi.list(), rolesApi.permissions()]));
  const [roleId, setRoleId] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saved, setSaved] = useState<Record<number, string[]>>({});

  if (!data) return <PageStates error={error} />;
  const [roles, permissions] = data;
  const staffRoles = roles.filter((r) => r.code !== 'CUSTOMER');
  const role = staffRoles.find((r) => r.id === roleId);
  const locked = !role || role.code === 'SUPER_ADMIN' || !can('roles:edit');
  const modules = [...new Set(permissions.map((p) => p.module))];

  function choose(id: number) {
    setRoleId(id);
    setMessage(null);
    setChecked(saved[id] ?? staffRoles.find((r) => r.id === id)!.permissions);
  }

  const toggle = (code: string) => setChecked(checked.includes(code) ? checked.filter((x) => x !== code) : [...checked, code]);

  async function save() {
    try {
      await rolesApi.savePermissions(roleId, checked);
      setSaved({ ...saved, [roleId]: checked });
      setMessage({ type: 'success', text: 'Permissions saved' });
    } catch (e) {
      setMessage({ type: 'error', text: (e as Error).message });
    }
  }

  return (
    <Stack spacing={2} maxWidth={700}>
      <Typography variant="h5">Roles and permissions</Typography>
      {message && <Alert severity={message.type}>{message.text}</Alert>}
      <TextField select label="Role" value={roleId || ''} onChange={(e) => choose(Number(e.target.value))}>
        {staffRoles.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
      </TextField>

      {role && (
        <Paper sx={{ p: 2 }}>
          {role.code === 'SUPER_ADMIN' && <Alert severity="info">Super Admin always has every permission.</Alert>}
          {modules.map((module) => (
            <Stack key={module} direction="row" alignItems="center" flexWrap="wrap">
              <Typography sx={{ width: 120, textTransform: 'capitalize' }}>{module}</Typography>
              {permissions.filter((p) => p.module === module).map((p) => (
                <FormControlLabel
                  key={p.id}
                  label={p.action}
                  disabled={locked}
                  control={<Checkbox checked={checked.includes(p.code)} onChange={() => toggle(p.code)} />}
                />
              ))}
            </Stack>
          ))}
          {!locked && <Button variant="contained" onClick={save} sx={{ mt: 2 }}>Save</Button>}
        </Paper>
      )}
    </Stack>
  );
}
