import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { useMasterdata } from '../hooks/useMasterdata';
import { imageUrl, price } from '../lib/format';
import type { Product } from '../types';
import ProductTabs from './ProductTabs';

/** Everything about one product, opened by the eye button on the admin table. */
export default function ProductViewDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { options, stockStatus } = useMasterdata();
  const stock = stockStatus(product.stock);
  const status = options('PRODUCT_STATUS').find((s) => s.key === product.status);
  const images = product.images?.length ? product.images : [product.image_path];

  const rows = [
    ['SKU', product.sku],
    ['Brand', product.brand_name],
    ['Category', product.category_name],
    ['Price', price(product.price)],
    ['Stock', String(product.stock)],
    ['Status', status?.display_text ?? product.status],
  ];

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{product.name}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <Stack direction="row" flexWrap="wrap" gap={1} maxWidth={{ sm: 330 }}>
              {images.map((path, index) => (
                <Box
                  key={path}
                  component="img"
                  src={imageUrl(path)}
                  alt={`${product.name} ${index + 1}`}
                  sx={{ width: index === 0 ? 320 : 72, height: index === 0 ? 260 : 72, objectFit: 'contain', borderRadius: 2, border: 1, borderColor: 'divider' }}
                />
              ))}
            </Stack>
            <Stack spacing={1} alignItems="flex-start">
              {rows.map(([label, value]) => (
                <Typography key={label}><b>{label}:</b> {value}</Typography>
              ))}
              <Chip size="small" color={stock.color} label={stock.label} />
            </Stack>
          </Stack>
          <ProductTabs product={product} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
