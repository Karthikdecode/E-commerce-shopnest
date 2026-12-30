import { Paper, Tab, Table, TableBody, TableCell, TableRow, Tabs, Box, Typography } from '@mui/material';
import { useState } from 'react';
import type { Product } from '../types';
import ProductReviews from './ProductReviews';

const TABS = ['Description', 'Specifications', 'Delivery', 'Returns', 'Reviews'];

/** The five sections under a product. */
export default function ProductTabs({ product }: { product: Product }) {
  const [tab, setTab] = useState('Description');

  // "RAM: 8 GB" -> name "RAM", value "8 GB"
  const specs = (product.specifications ?? '').split('\n').filter((line) => line.trim());

  // Delivery and Returns: one bullet point per line.
  const list = (text: string) => (
    <ul>
      {(text ?? '').split('\n').filter((line) => line.trim()).map((line, i) => <li key={i}><Typography>{line}</Typography></li>)}
    </ul>
  );

  return (
    <Paper>
      <Tabs value={tab} onChange={(_e, value) => setTab(value)} variant="scrollable">
        {TABS.map((name) => <Tab key={name} value={name} label={name} />)}
      </Tabs>
      <Box sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
        {tab === 'Description' && <Typography sx={{ whiteSpace: 'pre-line' }}>{product.description}</Typography>}
        {tab === 'Specifications' &&
          (specs.length ? (
            <Table size="small" sx={{ maxWidth: 500 }}>
              <TableBody>
                {specs.map((line, index) => {
                  const [name, ...rest] = line.split(':');
                  return (
                    <TableRow key={index}>
                      <TableCell sx={{ fontWeight: 700 }}>{name}</TableCell>
                      <TableCell>{rest.join(':').trim()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <Typography color="text.secondary">No specifications added.</Typography>
          ))}
        {tab === 'Delivery' && list(product.delivery_info)}
        {tab === 'Returns' && list(product.return_policy)}
        {tab === 'Reviews' && <ProductReviews productId={product.id} />}
      </Box>
    </Paper>
  );
}
