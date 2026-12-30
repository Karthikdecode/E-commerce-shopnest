import { Box, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { storeApi } from '../../api/store';
import CategoryFilter from '../../components/CategoryFilter';
import FilterList from '../../components/FilterList';
import PageStates from '../../components/PageStates';
import ProductCard from '../../components/ProductCard';
import { useFetch } from '../../hooks/useFetch';

/** Product list page. */
export default function Shop() {
  const { data: products, error } = useFetch(storeApi.list);
  // The filters are kept in the URL (/?category=Mobiles), so the Back button keeps them.
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const brand = params.get('brand') ?? '';
  const sort = params.get('sort') ?? 'new';

  if (!products) return <PageStates error={error} />;

  function setFilter(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }

  const shown = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (!category || p.category_name === category || p.parent_category_name === category) &&
      (!brand || p.brand_name === brand),
  );
  // The server already sends newest first, so only the price options need sorting.
  if (sort === 'low') shown.sort((a, b) => a.price - b.price);
  if (sort === 'high') shown.sort((a, b) => b.price - a.price);

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ md: 'flex-start' }}>
      <Paper sx={{ p: 2, width: { md: 220 }, flexShrink: 0 }}>
        <Stack spacing={2}>
          <CategoryFilter products={products} selected={category} onSelect={(v) => setFilter('category', v)} />
          <FilterList title="Brand" names={products.map((p) => p.brand_name)} selected={brand} onSelect={(v) => setFilter('brand', v)} />
        </Stack>
      </Paper>

      <Stack spacing={2} flexGrow={1}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField size="small" fullWidth label="Search products" value={search} onChange={(e) => setFilter('search', e.target.value)} />
          <TextField select size="small" label="Sort by" value={sort} onChange={(e) => setFilter('sort', e.target.value)} sx={{ minWidth: 200 }}>
            <MenuItem value="new">Newest first</MenuItem>
            <MenuItem value="low">Price: low to high</MenuItem>
            <MenuItem value="high">Price: high to low</MenuItem>
          </TextField>
        </Stack>
        <Typography color="text.secondary">{shown.length} products</Typography>

        {/* The grid fits as many 220px cards as the screen allows. */}
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {shown.map((product) => <ProductCard key={product.id} product={product} />)}
        </Box>
      </Stack>
    </Stack>
  );
}
