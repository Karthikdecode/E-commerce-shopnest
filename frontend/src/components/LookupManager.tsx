import { Alert, Button, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableRow, TextField, Typography } from '@mui/material';
import { useState, type FormEvent } from 'react';
import type { LookupApi } from '../api/lookups';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import type { Lookup } from '../types';
import ConfirmDialog from './ConfirmDialog';
import PageStates from './PageStates';

/** Add / edit / delete screen used by both Brands and Categories. */
interface Props {
  title: string;
  module: string;
  api: LookupApi;
  withParent?: boolean; // categories can sit under a main category
}

export default function LookupManager({ title, module, api, withParent }: Props) {
  const { can } = useAuth();
  const { data: items, setData: setItems, error, setError } = useFetch(api.list, title);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState(0);
  const [editing, setEditing] = useState<Lookup | null>(null);
  const [deleting, setDeleting] = useState<Lookup | null>(null);

  function reset() {
    setName('');
    setParentId(0);
    setEditing(null);
    setError('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) await api.update(editing.id, name, parentId || null);
      else await api.create(name, parentId || null);
      reset();
      setItems(await api.list());
    } catch (e) {
      const apiError = e as Error & { fields?: Record<string, string> };
      setError(apiError.fields?.name ? `Name: ${apiError.fields.name}` : apiError.message);
    }
  }

  async function remove(item: Lookup) {
    setDeleting(null);
    setError('');
    try {
      await api.remove(item.id);
      // Update the screen without reloading the page.
      setItems((current) => current?.filter((row) => row.id !== item.id));
      if (editing?.id === item.id) reset();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!items) return <PageStates error={error} />;

  return (
    <Stack spacing={2} maxWidth={600}>
      <Typography variant="h5">{title}</Typography>
      {error && <Alert severity="error">{error}</Alert>}

      {(editing ? can(`${module}:edit`) : can(`${module}:create`)) && (
      <Stack component="form" direction="row" spacing={1} onSubmit={save}>
        <TextField size="small" fullWidth label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        {withParent && (
          <TextField select size="small" label="Under" value={parentId} onChange={(e) => setParentId(Number(e.target.value))} sx={{ minWidth: 180 }}>
            <MenuItem value={0}>(Main category)</MenuItem>
            {items.filter((item) => !item.parent_id && item.id !== editing?.id).map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </TextField>
        )}
        <Button type="submit" variant="contained" disabled={!name.trim()}>
          {editing ? 'Update' : 'Add'}
        </Button>
        {editing && <Button onClick={reset}>Cancel</Button>}
      </Stack>
      )}

      <Paper>
        <Table size="small">
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell sx={{ pl: item.parent_id ? 6 : 2 }}>{item.parent_id ? `↳ ${item.name}` : item.name}</TableCell>
                <TableCell align="right">
                  {can(`${module}:edit`) && <Button onClick={() => { setEditing(item); setName(item.name); setParentId(item.parent_id ?? 0); }}>Edit</Button>}
                  {can(`${module}:delete`) && <Button color="error" onClick={() => setDeleting(item)}>Delete</Button>}
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell>Nothing added yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      <ConfirmDialog
        open={!!deleting}
        message={`Delete "${deleting?.name}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => remove(deleting!)}
      />
    </Stack>
  );
}
