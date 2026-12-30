import { Alert, Box, Button, IconButton, InputAdornment, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth';
import type { ApiError } from '../../api/client';
import { EmailIcon, EyeIcon, EyeOffIcon, LockIcon, PersonIcon } from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';

const TEXT = {
  admin: { title: 'Admin login', subtitle: 'Sign in to manage your store', panel: 'Products, orders and stock in one place.' },
  customer: { title: 'Welcome back', subtitle: 'Sign in to continue shopping', panel: 'Your favourite electronics, delivered to your door.' },
  register: { title: 'Create account', subtitle: 'It takes less than a minute', panel: 'Join ShopNest and start shopping today.' },
};

/** One screen for three uses: admin login, customer login and customer register. */
export default function Login({ mode }: { mode: 'admin' | 'customer' | 'register' }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const from: string | undefined = useLocation().state?.from;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const text = TEXT[mode];
  const isAdmin = mode === 'admin';

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const tokens =
        mode === 'register'
          ? await authApi.register(name, email, password)
          : await authApi.login(email, password, isAdmin ? 'ADMIN' : 'CUSTOMER');
      await signIn(tokens);
      navigate(isAdmin ? '/admin' : (from ?? '/'));
    } catch (e) {
      const { message, fields } = e as ApiError;
      setError({ message, fields });
      setBusy(false);
    }
  }

  /** Error text and the icons inside a field. */
  const fieldProps = (key: string, icon: ReactNode, end?: ReactNode) => ({
    error: !!error?.fields[key],
    helperText: error?.fields[key],
    fullWidth: true,
    slotProps: {
      input: {
        startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
        endAdornment: end,
      },
    },
  });

  const eyeButton = (
    <InputAdornment position="end">
      <IconButton edge="end" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Box
      sx={
        // The admin page has no store header, so it fills the whole screen.
        isAdmin
          ? { minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, background: 'linear-gradient(135deg, #0d1242, #3949ab)' }
          : { py: 4, display: 'grid', placeItems: 'center' }
      }
    >
      <Paper elevation={8} sx={{ display: 'flex', width: '100%', maxWidth: 820, overflow: 'hidden', borderRadius: 4 }}>
        {/* Left panel, hidden on phones */}
        <Box
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            width: '45%',
            p: 5,
            color: '#fff',
            background: isAdmin ? 'linear-gradient(160deg, #1a237e, #000a3c)' : 'linear-gradient(160deg, #3949ab, #1a237e)',
          }}
        >
          <Typography variant="h4" fontWeight={800}>ShopNest</Typography>
          <Box sx={{ width: 48, height: 4, bgcolor: 'secondary.main', my: 2, borderRadius: 2 }} />
          <Typography sx={{ opacity: 0.85 }}>{text.panel}</Typography>
        </Box>

        <Stack component="form" onSubmit={submit} noValidate spacing={2} sx={{ flex: 1, p: { xs: 3, sm: 5 } }}>
          <Box textAlign="center">
            <Box sx={{ width: 56, height: 56, mx: 'auto', mb: 1, borderRadius: '50%', bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center' }}>
              {isAdmin ? <LockIcon /> : <PersonIcon />}
            </Box>
            <Typography variant="h5" fontWeight={700}>{text.title}</Typography>
            <Typography variant="body2" color="text.secondary">{text.subtitle}</Typography>
          </Box>
          {error && <Alert severity="error">{error.message}</Alert>}

          {mode === 'register' && (
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} {...fieldProps('name', <PersonIcon color="action" />)} />
          )}
          <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} {...fieldProps('email', <EmailIcon color="action" />)} />
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            {...fieldProps('password', <LockIcon color="action" />, eyeButton)}
          />
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'register' ? 'Register' : 'Sign in'}
          </Button>

          {mode === 'customer' && <Button component={Link} to="/register" state={{ from }}>New customer? Register</Button>}
          {mode === 'register' && <Button component={Link} to="/login" state={{ from }}>Already registered? Sign in</Button>}
          <Button component={Link} to="/" color="inherit">← Back to store</Button>
        </Stack>
      </Paper>
    </Box>
  );
}
