import { storeApi } from '../api/store';
import { useCart } from '../context/CartContext';
import { useFetch } from './useFetch';

/**
 * Items with today's name, price and stock from the server.
 * buyNowId: the "Buy now" button (one product). selected: the products ticked in the cart.
 * Leave both out for the whole cart.
 */
export function useCartLines(buyNowId?: number, selected?: number[]) {
  const cart = useCart();
  const items = buyNowId
    ? [{ product_id: buyNowId, qty: 1 }]
    : cart.items.filter((i) => !selected || selected.includes(i.product_id));
  const { data: products, error } = useFetch(storeApi.list);

  const lines = products
    ? items.flatMap((item) => {
        const product = products.find((p) => p.id === item.product_id);
        return product ? [{ ...item, product }] : [];
      })
    : undefined;
  const total = lines?.reduce((sum, line) => sum + line.product.price * line.qty, 0) ?? 0;

  return { items, lines, total, error };
}
