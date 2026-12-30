import { Alert, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ApiError } from '../../api/client';
import { brandsApi, categoriesApi } from '../../api/lookups';
import { productsApi } from '../../api/products';
import ImageUploader from '../../components/ImageUploader';
import PageStates from '../../components/PageStates';
import { useFetch } from '../../hooks/useFetch';
import { useMasterdata } from '../../hooks/useMasterdata';
import type { Lookup, Product } from '../../types';

/** Loads the dropdown values (and the product when editing), then shows the form. */
export default function ProductForm() {
  const { id } = useParams(); // present only on the edit page
  const { data, error } = useFetch(
    () => Promise.all([brandsApi.list(), categoriesApi.list(), id ? productsApi.get(id) : undefined]),
    id,
  );

  if (!data) return <PageStates error={error} />;
  const [brands, categories, product] = data;
  return <Fields key={id} brands={brands} categories={categories} product={product} />;
}

function Fields({ brands, categories, product }: { brands: Lookup[]; categories: Lookup[]; product?: Product }) {
  const navigate = useNavigate();
  const { options } = useMasterdata();
  const [values, setValues] = useState({
    name: product?.name ?? '',
    brand_id: String(product?.brand_id ?? ''),
    category_id: String(product?.category_id ?? ''),
    price: String(product?.price ?? ''),
    stock: String(product?.stock ?? ''),
    description: product?.description ?? '',
    specifications: product?.specifications ?? '',
    delivery_info: product?.delivery_info ?? "Delivered in 3 to 5 working days\nFree delivery on all orders\nCash on delivery available",
    return_policy: product?.return_policy ?? "7 day return for damaged items\nKeep the original box and bill\nRefund in 5 working days after pickup",
    sku: product?.sku ?? '',
    status: product?.status ?? 'ACTIVE',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>(() =>
    product ? (product.images?.length ? product.images : [product.image_path]) : [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  /** Common props for every text field. */
  const field = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValues({ ...values, [name]: e.target.value }),
    error: !!errors[name],
    helperText: errors[name],
    fullWidth: true,
  });

  function showError(e: unknown) {
    setMessage((e as ApiError).message);
    setErrors((e as ApiError).fields);
  }

  async function generateSku() {
    setMessage('');
    setErrors({});
    try {
      const sku = await productsApi.generateSku(values.name, values.brand_id, values.category_id);
      setValues((current) => ({ ...current, sku }));
    } catch (e) {
      showError(e);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    setErrors({});
    setSaving(true);

    // FormData is needed to send files.
    const form = new FormData();
    Object.entries(values).forEach(([key, value]) => form.append(key, value));
    if (product) form.append('version', String(product.version)); // edit lock
    if (product) form.append('existing_images', JSON.stringify(existingImages));
    files.forEach((file) => form.append('images', file));

    try {
      if (product) await productsApi.update(String(product.id), form);
      else await productsApi.create(form);
      navigate('/admin/products');
    } catch (e) {
      showError(e);
      setSaving(false);
    }
  }

  return (
    <Paper component="form" onSubmit={save} noValidate sx={{ p: 3, maxWidth: 700 }}>
      <Stack spacing={2}>
        <Typography variant="h5">{product ? 'Edit product' : 'Add product'}</Typography>
        {message && <Alert severity="error">{message}</Alert>}

        <TextField label="Name" {...field('name')} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField select label="Brand" {...field('brand_id')}>
            {brands.map((b) => <MenuItem key={b.id} value={String(b.id)}>{b.name}</MenuItem>)}
          </TextField>
          <TextField select label="Category" {...field('category_id')}>
            {categories.map((c) => <MenuItem key={c.id} value={String(c.id)}>{c.parent_name ? `${c.parent_name} › ${c.name}` : c.name}</MenuItem>)}
          </TextField>
        </Stack>
        <Typography variant="caption">
          Missing one? <Link to="/admin/brands">Manage brands</Link> or <Link to="/admin/categories">manage categories</Link>.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Price (₹)" type="number" {...field('price')} />
          <TextField label="Stock" type="number" {...field('stock')} />
        </Stack>
        <TextField label="Description" multiline rows={4} {...field('description')} />
        <TextField label="Specifications (one per line, e.g. RAM: 8 GB)" multiline rows={4} {...field('specifications')} />
        <TextField label="Delivery (one point per line)" multiline rows={3} {...field('delivery_info')} />
        <TextField label="Returns (one point per line)" multiline rows={3} {...field('return_policy')} />
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <TextField label="SKU" {...field('sku')} slotProps={{ input: { readOnly: true } }} helperText={errors.sku ?? 'Generated on save if empty'} />
          <Button variant="outlined" onClick={generateSku} sx={{ height: 56, whiteSpace: 'nowrap', px: 3 }}>Generate SKU</Button>
        </Stack>
        <ImageUploader
          files={files}
          existingImages={existingImages}
          error={errors.image}
          onFilesChange={setFiles}
          onExistingChange={setExistingImages}
        />
        {/* Options come from the masterdata table. Only "ACTIVE" products show in the store. */}
        <TextField select label="Status" {...field('status')}>
          {(options('PRODUCT_STATUS').length ? options('PRODUCT_STATUS') : [{ key: values.status, display_text: values.status }]).map((s) => <MenuItem key={s.key} value={s.key}>{s.display_text}</MenuItem>)}
        </TextField>

        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          <Button component={Link} to="/admin/products">Cancel</Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
