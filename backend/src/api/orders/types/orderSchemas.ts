import { z } from 'zod';

const text = (label: string, max: number) => z.string({ required_error: `${label} is required` }).trim().min(2, `${label} is required`).max(max);

export const checkoutSchema = z
  .object({
    full_name: text('Name', 100),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number'),
    address: text('Address', 300),
    pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a 6 digit pincode'),
    payment_method: z.enum(['COD', 'UPI', 'CARD']),
    upi_id: z.string().trim().optional(),
    card_number: z.string().trim().optional(),
    items: z
      .array(z.object({ product_id: z.number().int().positive(), qty: z.number().int().min(1).max(10) }))
      .min(1, 'Your cart is empty')
      .max(50),
  })
  .superRefine((value, ctx) => {
    if (value.payment_method === 'UPI' && !/^[\w.-]+@\w+$/.test(value.upi_id ?? '')) {
      ctx.addIssue({ code: 'custom', path: ['upi_id'], message: 'Enter a UPI ID like name@bank' });
    }
    if (value.payment_method === 'CARD' && !/^\d{16}$/.test(value.card_number ?? '')) {
      ctx.addIssue({ code: 'custom', path: ['card_number'], message: 'Enter a 16 digit card number' });
    }
  });

export const statusSchema = z.object({ status: z.enum(['PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED']) });

export type CheckoutInput = z.infer<typeof checkoutSchema>;
