import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { storeApi } from '../../api/store';
import AddToCartButton from '../../components/AddToCartButton';
import ProductTabs from '../../components/ProductTabs';
import PageStates from '../../components/PageStates';
import { useFetch } from '../../hooks/useFetch';
import { useMasterdata } from '../../hooks/useMasterdata';
import { imageUrl, price } from '../../lib/format';

export default function ProductDetail() {
  const { id = '' } = useParams();
  const { stockStatus } = useMasterdata();
  const navigate = useNavigate();
  // "default" means this page was opened directly, so there is no list to go back to.
  const openedDirectly = useLocation().key === 'default';
  const { data: product, error } = useFetch(() => storeApi.get(id), id);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [id]);

  if (!product) return <PageStates error={error} />;
  const status = stockStatus(product.stock);
  const images = product.images?.length ? product.images : [product.image_path];
  const activeImage = images[selectedIndex] ?? images[0];

  return (
    <Stack spacing={2}>
      <Button onClick={() => (openedDirectly ? navigate('/') : navigate(-1))} sx={{ alignSelf: 'flex-start' }}>← Back to products</Button>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={4}>
        <Stack spacing={1.5} sx={{ width: { xs: '100%', md: '50%' }, alignSelf: 'flex-start' }}>
          <Box
            component="img"
            src={imageUrl(activeImage)}
            alt={product.name}
            sx={{ width: '100%', maxHeight: 460, objectFit: 'contain', borderRadius: 2, bgcolor: 'background.paper' }}
          />
          {images.length > 1 && (
            <Stack direction="row" flexWrap="wrap" gap={1}>
              {images.map((path, index) => (
                <Box
                  key={`${path}-${index}`}
                  component="img"
                  src={imageUrl(path)}
                  alt={`${product.name} ${index + 1}`}
                  onClick={() => setSelectedIndex(index)}
                  sx={{
                    width: 68,
                    height: 68,
                    objectFit: 'cover',
                    borderRadius: 1.5,
                    cursor: 'pointer',
                    border: '2px solid',
                    borderColor: index === selectedIndex ? 'primary.main' : 'divider',
                  }}
                />
              ))}
            </Stack>
          )}
        </Stack>
        <Stack spacing={2} alignItems="flex-start">
          <Typography variant="overline">{product.brand_name}</Typography>
          <Typography variant="h4">{product.name}</Typography>
          <Typography variant="h5" color="primary">{price(product.price)}</Typography>
          <Chip color={status.color} label={status.label} />
          <AddToCartButton product={product} />
          <Typography color="text.secondary">
            Category: {product.parent_category_name && `${product.parent_category_name} › `}<Link to={`/?category=${encodeURIComponent(product.category_name)}`}>{product.category_name}</Link>
          </Typography>
        </Stack>
      </Stack>
      <ProductTabs key={product.id} product={product} />
    </Stack>
  );
}
