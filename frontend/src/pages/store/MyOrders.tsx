import { Alert, Stack, Typography } from '@mui/material';
import { Navigate, useLocation } from 'react-router-dom';
import { ordersApi } from '../../api/shop';
import OrderCard from '../../components/OrderCard';
import PageStates from '../../components/PageStates';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';

export default function MyOrders() {
  const { user, loading } = useAuth();
  if (loading) return <PageStates error="" />;
  if (user?.user_type !== 'CUSTOMER') return <Navigate to="/login" state={{ from: '/orders' }} replace />;
  return <List />;
}

function List() {
  const placed: number | undefined = useLocation().state?.placed;
  const { data: orders, error } = useFetch(ordersApi.mine);
  if (!orders) return <PageStates error={error} />;

  return (
    <Stack spacing={2} maxWidth={750} mx="auto">
      {placed && <Alert severity="success">Thank you! Your order #{placed} is placed.</Alert>}
      <Typography variant="h5">My orders</Typography>
      {!orders.length && <Typography>No orders yet.</Typography>}
      {orders.map((order) => <OrderCard key={order.id} order={order} />)}
    </Stack>
  );
}
