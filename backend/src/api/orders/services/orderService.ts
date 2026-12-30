import { pool, query } from '../../../config/postgresDbPool.js';
import { T } from '../../../config/tableNames.js';
import { AppError } from '../../../error.js';
import { addNotification } from '../../notifications/services/notificationService.js';
import type { CheckoutInput } from '../types/orderSchemas.js';


function demoPayment({ payment_method, upi_id, card_number }: CheckoutInput) {
  if (payment_method === 'UPI' && upi_id === 'fail@upi') throw new AppError(402, 'UPI payment failed (test). Try again.');
  if (payment_method === 'CARD' && card_number === '4000000000000002') throw new AppError(402, 'Card declined (test). Try another card.');
  return payment_method === 'COD' ? 'PENDING' : 'PAID';
}


export async function checkout(userId: number, input: CheckoutInput) {
  const paymentStatus = demoPayment(input);
  const qtyOf = new Map(input.items.map((item) => [item.product_id, item.qty]));
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. LOCK: "FOR UPDATE" makes a second buyer of the same product wait until this order finishes,
    //    so the last piece cannot be sold twice. ORDER BY id avoids two orders blocking each other.
    const { rows: products } = await client.query(
      `SELECT id, name, price, stock FROM ${T.products}
       WHERE id = ANY($1) AND status = 'ACTIVE' ORDER BY id FOR UPDATE`,
      [[...qtyOf.keys()]],
    );
    if (products.length !== qtyOf.size) throw new AppError(409, 'A product in your cart is no longer available');

    const short = products.find((p) => p.stock < qtyOf.get(p.id)!);
    if (short) {
      throw new AppError(409, short.stock === 0 ? `${short.name} just sold out` : `Only ${short.stock} of ${short.name} left`);
    }

    // 2. Save the order
    const items = products.map((p) => ({ product_id: p.id, name: p.name, price: p.price, qty: qtyOf.get(p.id)! }));
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const { rows: [order] } = await client.query(
      `INSERT INTO ${T.orders} (user_id, full_name, items, total, payment_method, payment_status)
       VALUES ($1, $2, $3::jsonb, $4, $5, $6) RETURNING id`,
      [userId, input.full_name, JSON.stringify(items), total,
        input.payment_method, paymentStatus],
    );

    // 3. Reduce stock
    for (const item of items) {
      const { rows: [left] } = await client.query(
        `UPDATE ${T.products} SET stock = stock - $1, version = version + 1 WHERE id = $2 RETURNING stock`,
        [item.qty, item.product_id],
      );
      if (left.stock === 0) await addNotification(`${item.name} is now out of stock`, '/admin/products', 'products:view', client);
    }

    // 4. Delivery details are stored only in the users table.
    await client.query(
      `UPDATE ${T.users} SET mobile = $1, address = $2, pincode = $3 WHERE id = $4`,
      [input.mobile, input.address, input.pincode, userId],
    );

    // 5. Tell the admin
    await addNotification(`New order #${order.id} from ${input.full_name} for ₹${total}`, '/admin/orders', 'orders:view', client);

    await client.query('COMMIT');
    return { order_id: order.id, total, payment_status: paymentStatus };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** Give a userId for "My orders", leave it out for the admin. */
export function listOrders(userId?: number) {
  return query(
    `SELECT o.*, u.mobile, u.address, u.pincode
     FROM ${T.orders} o JOIN ${T.users} u ON u.id = o.user_id
     ${userId ? 'WHERE o.user_id = $1' : ''} ORDER BY o.id DESC`,
    userId ? [userId] : [],
  );
}

// From each status, which statuses are allowed next.
const NEXT: Record<string, string[]> = {
  PLACED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
};

export async function changeStatus(orderId: number, status: string) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // LOCK the order, so two admins cannot both cancel it and return the stock twice.
    const { rows: [order] } = await client.query(
      `SELECT status, payment_status, items FROM ${T.orders} WHERE id = $1 FOR UPDATE`,
      [orderId],
    );
    if (!order) throw new AppError(404, 'Order not found');
    if (!NEXT[order.status]?.includes(status)) throw new AppError(409, `This order is already ${order.status}. Refresh the page.`);

    let payment = order.payment_status;
    if (status === 'DELIVERED') payment = 'PAID'; // cash is collected on delivery
    if (status === 'CANCELLED') {
      if (payment === 'PAID') payment = 'REFUNDED';
      // Put the stock back.
      for (const item of order.items) {
        await client.query(`UPDATE ${T.products} SET stock = stock + $1, version = version + 1 WHERE id = $2`, [item.qty, item.product_id]);
      }
    }

    // Save the new status and add it to the timeline with the current time.
    await client.query(
      `UPDATE ${T.orders}
       SET status = $1::text, payment_status = $2,
           history = history || jsonb_build_array(jsonb_build_object('status', $1::text, 'at', NOW()))
       WHERE id = $3`,
      [status, payment, orderId],
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
