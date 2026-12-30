import { Alert, Button, Divider, FormControlLabel, Paper, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import type { ApiError } from '../../api/client';
import { ordersApi } from '../../api/shop';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useCartLines } from '../../hooks/useCartLines';
import { useMasterdata } from '../../hooks/useMasterdata';
import { price } from '../../lib/format';

/** Address + payment on one page. */
export default function Checkout() {
  const { user, loading, reload } = useAuth();
  const { setQty } = useCart();
  const [params] = useSearchParams();
  const buyNowId = Number(params.get('buy')) || undefined; // set by the "Buy now" button
  const selected = params.get('items')?.split(',').map(Number); // ticked in the cart
  const { items, lines, total, error: loadError } = useCartLines(buyNowId, selected);
  const { options } = useMasterdata();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', mobile: '', address: '', pincode: '', payment_method: 'COD', upi_id: '', card_number: '' });
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  // Fill the delivery details saved in the profile; the customer can still change them.
  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      full_name: current.full_name || user.name,
      mobile: current.mobile || (user.mobile ?? ''),
      address: current.address || (user.address ?? ''),
      pincode: current.pincode || (user.pincode ?? ''),
    }));
  }, [user]);

  if (loading) return <PageStates error="" />;
  if (user?.user_type !== 'CUSTOMER') return <Navigate to="/login" state={{ from: `/checkout?${params}` }} replace />;
  if (!items.length && !placing) return <Navigate to="/cart" replace />;
  if (!lines) return <PageStates error={loadError} />;

  if (!lines.length) return <Navigate to="/" replace />; // the product is no longer sold

  async function placeOrder(event: FormEvent) {
    event.preventDefault();
    setError('');
    setErrors({});
    setPlacing(true); // also stops a double click from ordering twice
    try {
      const order = await ordersApi.checkout({ ...form, items });
      await reload(); // the address is now saved in the profile too
      navigate('/orders', { state: { placed: order.order_id } });
      // Remove only what was bought; unticked products stay in the cart.
      if (!buyNowId) items.forEach((item) => setQty(item.product_id, 0));
    } catch (e) {
      setError((e as ApiError).message);
      setErrors((e as ApiError).fields);
      setPlacing(false);
    }
  }

  const field = (name: keyof typeof form, label: string) => ({
    label,
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
    error: !!errors[name],
    helperText: errors[name],
    fullWidth: true,
    size: 'small' as const,
  });

  return (
    <Paper component="form" onSubmit={placeOrder} noValidate sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Stack spacing={2}>
        <Typography variant="h5">Checkout</Typography>
        {error && <Alert severity="error">{error} <Link to="/cart">View cart</Link></Alert>}

        <Typography variant="subtitle1">Delivery address</Typography>
        <TextField {...field('full_name', 'Full name')} />
        <TextField {...field('mobile', 'Mobile number')} />
        <TextField {...field('address', 'Address')} multiline rows={2} />
        <TextField {...field('pincode', 'Pincode')} />

        <Typography variant="subtitle1">Payment</Typography>
        <Alert severity="info">Demo payment: no real money is taken. To see a failed payment use UPI fail@upi or card 4000000000000002.</Alert>
        <RadioGroup row value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
          {options('PAYMENT_METHOD').map((m) => <FormControlLabel key={m.key} value={m.key} control={<Radio />} label={m.display_text} />)}
        </RadioGroup>
        {form.payment_method === 'UPI' && <TextField {...field('upi_id', 'UPI ID (name@bank)')} />}
        {form.payment_method === 'CARD' && <TextField {...field('card_number', 'Test card number (16 digits)')} />}

        <Divider />
        {lines.map((l) => (
          <Stack key={l.product_id} direction="row" justifyContent="space-between">
            <Typography>{l.product.name} × {l.qty}</Typography>
            <Typography>{price(l.product.price * l.qty)}</Typography>
          </Stack>
        ))}
        <Typography variant="h6" textAlign="right">Total: {price(total)}</Typography>
        <Button type="submit" variant="contained" color="secondary" size="large" disabled={placing}>
          {placing ? 'Placing order...' : form.payment_method === 'COD' ? 'Place order' : `Pay ${price(total)}`}
        </Button>
      </Stack>
    </Paper>
  );
}
