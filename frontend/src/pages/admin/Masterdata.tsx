import { Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { masterdataApi, type MasterdataInput } from '../../api/admin';
import type { ApiError } from '../../api/client';
import ConfirmDialog from '../../components/ConfirmDialog';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { chipColor } from '../../hooks/useMasterdata';
import type { Masterdata as Row } from '../../types';

const EMPTY: MasterdataInput = { domain: '', key: '', display_text: '', value: '', color: '', display_order: 1, is_active: true };

export default function Masterdata() {
  const { can } = useAuth();
  const { data: rows, setData: setRows, error, setError } = useFetch(masterdataApi.list);
  const [form, setForm] = useState<MasterdataInput | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [formError, setFormError] = useState('');

  function open(row: Row | null) {
    setEditing(row);
    setFormError('');
    setForm(row ? { ...row } : EMPTY);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) await masterdataApi.update(editing.id, form!);
      else await masterdataApi.create(form!);
      setForm(null);
      setRows(await masterdataApi.list());
    } catch (e) {
      const { message, fields } = e as ApiError;
      setFormError(Object.entries(fields).map(([name, text]) => `${name}: ${text}`).join(', ') || message);
    }
  }

  async function remove(row: Row) {
    setDeleting(null);
    setError('');
    try {
      await masterdataApi.remove(row.id);
      setRows((current) => current?.filter((r) => r.id !== row.id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!rows) return <PageStates error={error} />;

  const field = (name: 'domain' | 'key' | 'display_text' | 'value' | 'color' | 'display_order', label: string) => ({
    label,
    value: form?.[name] ?? '',
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form!, [name]: e.target.value }),
    size: 'small' as const,
  });

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="h5">Master data</Typography>
        {can('masterdata:edit') && <Button variant="contained" onClick={() => open(null)}>Add value</Button>}
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Domain</TableCell>
              <TableCell>Key</TableCell>
              <TableCell>Display text</TableCell>
              <TableCell>Value</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.domain}</TableCell>
                <TableCell>{row.key}</TableCell>
                <TableCell><Chip size="small" color={chipColor(row.color)} label={row.display_text} /></TableCell>
                <TableCell>{row.value}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  {can('masterdata:edit') && <Button onClick={() => open(row)}>Edit</Button>}
                  {can('masterdata:edit') && !row.is_system && <Button color="error" onClick={() => setDeleting(row)}>Delete</Button>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={!!form} onClose={() => setForm(null)} fullWidth maxWidth="xs">
        <form onSubmit={save}>
          <DialogTitle>{editing ? 'Edit value' : 'Add value'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} pt={1}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <TextField {...field('domain', 'Domain')} disabled={!!editing} />
              <TextField {...field('key', 'Key')} disabled={!!editing} />
              <TextField {...field('display_text', 'Display text')} />
              <TextField {...field('value', 'Value (optional)')} />
              <TextField {...field('color', 'Colour: success, warning, error')} />
              <TextField {...field('display_order', 'Order')} type="number" />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setForm(null)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        message={`Delete "${deleting?.display_text}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => remove(deleting!)}
      />
    </Stack>
  );
}
