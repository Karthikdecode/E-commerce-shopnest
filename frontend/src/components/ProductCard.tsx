import { Box, Card, CardActionArea, CardContent, CardMedia, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { imageUrl, price } from '../lib/format';
import AddToCartButton from './AddToCartButton';
import type { Product } from '../types';

export default function ProductCard({ product }: { product: Product }) {
  const thumbnail = product.images?.[0] ?? product.image_path;
  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', transition: 'box-shadow .2s', '&:hover': { boxShadow: 6 } }}>
      <CardActionArea component={Link} to={`/product/${product.id}`}>
        <CardMedia component="img" height="220" image={imageUrl(thumbnail)} alt={product.name} />
        <CardContent>
          <Typography variant="caption" color="text.secondary">{product.brand_name}</Typography>
          <Typography variant="subtitle1" noWrap>{product.name}</Typography>
          <Typography variant="h6" color="primary">{price(product.price)}</Typography>
        </CardContent>
      </CardActionArea>
      <Box sx={{ p: 2, pt: 0, mt: 'auto' }}>
        <AddToCartButton product={product} />
      </Box>
    </Card>
  );
}
