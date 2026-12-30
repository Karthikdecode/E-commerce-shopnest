import { createTheme } from '@mui/material';

export const theme = createTheme({
  palette: {
    primary: { main: '#1a237e' },
    secondary: { main: '#ff8f00' }, // "Add to cart" buttons
    background: { default: '#f4f5fa' },
  },
  shape: { borderRadius: 10 },
  components: { MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } } },
});
