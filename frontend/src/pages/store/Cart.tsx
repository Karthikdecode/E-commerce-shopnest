import { Box, Button, Checkbox, FormControlLabel, Paper, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageStates from '../../components/PageStates';
import { useCart } from '../../context/CartContext';
import { useCartLines } from '../../hooks/useCartLines';
import { imageUrl, price } from '../../lib/format';

export default function Cart() {
  const { setQty } = useCart();
  const { lines, error } = useCartLines();
  // Nothing is ticked at first; the customer chooses what to buy.
  const [ticked, setTicked] = useState<number[]>([]);

  if (!lines) return <PageStates error={error} />;
  if (!lines.length) {
    return (
      <Stack spacing={2} alignItems="center" py={6}>
        <Typography variant="h6">Your cart is empty</Typography>
        <Button variant="contained" component={Link} to="/">Shop now</Button>
      </Stack>
    );
  }

  // A product with not enough stock cannot be ticked.
  const canBuy = lines.filter((l) => l.qty <= l.product.stock);
  const selected = canBuy.filter((l) => ticked.includes(l.product_id));
  const total = selected.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const allTicked = canBuy.length > 0 && selected.length === canBuy.length;

  const toggle = (id: number) => setTicked(ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id]);

  return (
    <Stack spacing={2} maxWidth={750} mx="auto">
      <Typography variant="h5">Your cart</Typography>
      <FormControlLabel
        label="Select all"
        control={
          <Checkbox
            checked={allTicked}
            indeterminate={!allTicked && selected.length > 0}
            onChange={() => setTicked(allTicked ? [] : canBuy.map((l) => l.product_id))}
          />
        }
        sx={{ pl: 2 }}
      />
      {lines.map(({ product, qty }) => (
        <Paper key={product.id} sx={{ p: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Checkbox
              checked={selected.some((l) => l.product_id === product.id)}
              disabled={qty > product.stock}
              onChange={() => toggle(product.id)}
              inputProps={{ 'aria-label': `Select ${product.name}` }}
            />
            <Box component="img" src={imageUrl(product.images?.[0] ?? product.image_path)} alt={product.name} sx={{ width: 80, height: 80, objectFit: 'contain' }} />
            <Box flexGrow={1}>
              <Typography>{product.name}</Typography>
              <Typography color="primary" fontWeight={700}>{price(product.price)}</Typography>
              {qty > product.stock && <Typography color="error" variant="caption">Only {product.stock} left</Typography>}
              <Stack direction="row" alignItems="center">
                <Button size="small" onClick={() => setQty(product.id, qty - 1)}>−</Button>
                <Typography>{qty}</Typography>
                <Button size="small" disabled={qty >= Math.min(product.stock, 10)} onClick={() => setQty(product.id, qty + 1)}>+</Button>
                <Button size="small" color="error" onClick={() => setQty(product.id, 0)}>Remove</Button>
              </Stack>
            </Box>
            <Typography>{price(product.price * qty)}</Typography>
          </Stack>
        </Paper>
      ))}
      <Typography variant="h6" textAlign="right">Total ({selected.length} selected): {price(total)}</Typography>
      {selected.length ? (
        <Button variant="contained" color="secondary" component={Link} to={`/checkout?items=${selected.map((l) => l.product_id).join(',')}`}>
          Proceed to checkout
        </Button>
      ) : (
        <Button variant="contained" disabled>Select a product to checkout</Button>
      )}
    </Stack>
  );
}
