import { Alert, Avatar, Button, Chip, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../../api/products';
import ConfirmDialog from '../../components/ConfirmDialog';
import ProductViewDialog from '../../components/ProductViewDialog';
import { EyeIcon } from '../../components/Icons';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { chipColor, useMasterdata } from '../../hooks/useMasterdata';
import { imageUrl, price } from '../../lib/format';
import type { Product } from '../../types';

export default function Products() {
  const { can } = useAuth();
  const { options, stockStatus } = useMasterdata();
  const { data: products, setData: setProducts, error, setError } = useFetch(productsApi.list);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);

  async function remove(product: Product) {
    setDeleting(null);
    setError('');
    try {
      await productsApi.remove(product.id);
      // Remove the row from state, so the table updates without a page refresh.
      setProducts((current) => current?.filter((p) => p.id !== product.id));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (!products) return <PageStates error={error} />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between">
        <Typography variant="h5">Products</Typography>
        {can('products:create') && <Button variant="contained" component={Link} to="/admin/products/new">Add product</Button>}
      </Stack>
      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Image</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Brand</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Inventory</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.map((product) => {
              const stock = stockStatus(product.stock);
              const status = options('PRODUCT_STATUS').find((s) => s.key === product.status);
              const images = product.images?.length ? product.images : [product.image_path];
              return (
                <TableRow key={product.id}>
                  <TableCell>
                    <Avatar variant="rounded" src={imageUrl(images[0])} alt={product.name} />
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.brand_name}</TableCell>
                  <TableCell>{product.sku}</TableCell>
                  <TableCell>{price(product.price)}</TableCell>
                  <TableCell><Chip size="small" color={stock.color} label={`${stock.label} (${product.stock})`} /></TableCell>
                  <TableCell><Chip size="small" variant="outlined" color={chipColor(status?.color)} label={status?.display_text ?? product.status} /></TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <IconButton color="primary" aria-label={`View ${product.name}`} title="View" onClick={() => setViewing(product)}>
                      <EyeIcon />
                    </IconButton>
                    {can('products:edit') && <Button component={Link} to={`/admin/products/${product.id}/edit`}>Edit</Button>}
                    {can('products:delete') && <Button color="error" onClick={() => setDeleting(product)}>Delete</Button>}
                  </TableCell>
                </TableRow>
              );
            })}
            {products.length === 0 && (
              <TableRow>
                <TableCell colSpan={8}>No products yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {viewing && <ProductViewDialog product={viewing} onClose={() => setViewing(null)} />}

      <ConfirmDialog
        open={!!deleting}
        message={`Delete "${deleting?.name}"?`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => remove(deleting!)}
      />
    </Stack>
  );
}
