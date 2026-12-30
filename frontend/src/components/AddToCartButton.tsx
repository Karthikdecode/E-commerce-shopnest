import { Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

export default function AddToCartButton({ product }: { product: Product }) {
  const { user } = useAuth();
  const { items, setQty } = useCart();
  const navigate = useNavigate();
  if (user?.user_type === 'ADMIN') return null; // staff do not shop

  const inCart = items.find((i) => i.product_id === product.id)?.qty ?? 0;
  const max = Math.min(product.stock, 10);

  return (
    <Stack spacing={1} width="100%" maxWidth={320}>
      <Button fullWidth variant="contained" color="secondary" disabled={inCart >= max} onClick={() => setQty(product.id, inCart + 1)}>
        {product.stock === 0 ? 'Out of stock' : inCart ? `Add more (${inCart} in cart)` : 'Add to cart'}
      </Button>
      {/* Buys only this product; the cart stays as it is. */}
      <Button fullWidth variant="contained" disabled={product.stock === 0} onClick={() => navigate(`/checkout?buy=${product.id}`)}>
        Buy now
      </Button>
    </Stack>
  );
}
