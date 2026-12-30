import { Button, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Stack spacing={2} alignItems="center" py={6}>
      <Typography variant="h5">Page not found</Typography>
      <Button component={Link} to="/" variant="contained">Go to store</Button>
    </Stack>
  );
}
