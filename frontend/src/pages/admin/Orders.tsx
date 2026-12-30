import { Alert, Button, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { ordersApi } from '../../api/shop';
import OrderCard from '../../components/OrderCard';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { useMasterdata } from '../../hooks/useMasterdata';

// The button(s) shown for each status. The server checks the same rules.
const NEXT: Record<string, string[]> = {
  PLACED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
};

export default function Orders() {
  const { can } = useAuth();
  const { options } = useMasterdata();
  const { data: orders, setData: setOrders, error, setError } = useFetch(ordersApi.all);

  // New orders appear without refreshing the page.
  useEffect(() => {
    const timer = setInterval(() => ordersApi.all().then(setOrders).catch(() => {}), 10000);
    return () => clearInterval(timer);
  }, []);

  async function change(id: number, status: string) {
    setError('');
    try {
      await ordersApi.setStatus(id, status);
    } catch (e) {
      setError((e as Error).message);
    }
    setOrders(await ordersApi.all());
  }

  if (!orders) return <PageStates error={error} />;
  const label = (key: string) => (key === 'CANCELLED' ? 'Cancel order' : `Mark ${options('ORDER_STATUS').find((s) => s.key === key)?.display_text ?? key}`);

  return (
    <Stack spacing={2} maxWidth={800}>
      <Typography variant="h5">Orders</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {!orders.length && <Typography>No orders yet.</Typography>}
      {orders.map((order) => (
        <OrderCard key={order.id} order={order}>
          {can('orders:edit') && NEXT[order.status] && (
            <Stack direction="row" spacing={1}>
              {NEXT[order.status].map((next) => (
                <Button key={next} size="small" variant="outlined" color={next === 'CANCELLED' ? 'error' : 'primary'} onClick={() => change(order.id, next)}>
                  {label(next)}
                </Button>
              ))}
            </Stack>
          )}
        </OrderCard>
      ))}
    </Stack>
  );
}
