import { Alert, Box, CircularProgress } from '@mui/material';

/** Shown while a page has no data yet: a spinner, or the error. */
export default function PageStates({ error }: { error: string }) {
  if (error) return <Alert severity="error">{error}</Alert>;
  return (
    <Box textAlign="center" py={6}>
      <CircularProgress />
    </Box>
  );
}
