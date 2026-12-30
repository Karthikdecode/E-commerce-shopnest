import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

interface Props {
  open: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string; // text of the red button
}

export default function ConfirmDialog({ open, message, onCancel, onConfirm, confirmLabel = 'Delete' }: Props) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogContent>{message}</DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancel</Button>
        <Button color="error" variant="contained" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
