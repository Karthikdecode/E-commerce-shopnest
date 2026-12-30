import { Chip, Paper, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useMasterdata } from '../hooks/useMasterdata';
import { ORDER_COLORS } from '../lib/orderColors';
import { price } from '../lib/format';
import type { Order } from '../types';
import OrderTimeline from './OrderTimeline';

/** One order, used on "My orders" and on the admin page (which adds buttons as children). */
export default function OrderCard({ order, children }: { order: Order; children?: ReactNode }) {
  const { options } = useMasterdata();
  const status = options('ORDER_STATUS').find((s) => s.key === order.status);
  const method = options('PAYMENT_METHOD').find((m) => m.key === order.payment_method);

  return (
    <Paper sx={{ p: 2 }}>
      <Stack spacing={1}>
        <Stack direction="row" justifyContent="space-between">
          <Typography fontWeight={700}>Order #{order.id} · {new Date(order.created_at).toLocaleString('en-IN')}</Typography>
          <Chip size="small" sx={{ bgcolor: ORDER_COLORS[order.status], color: '#fff' }} label={status?.display_text ?? order.status} />
        </Stack>
        {order.items.map((item) => (
          <Typography key={item.product_id}>{item.name} × {item.qty} — {price(item.price * item.qty)}</Typography>
        ))}
        <Typography variant="body2" color="text.secondary">
          {order.full_name}, {order.mobile}, {order.address} - {order.pincode}
        </Typography>
        <Typography>
          Total <b>{price(order.total)}</b> · {method?.display_text ?? order.payment_method} · {order.payment_status}
        </Typography>
        <OrderTimeline order={order} />
        {children}
      </Stack>
    </Paper>
  );
}
