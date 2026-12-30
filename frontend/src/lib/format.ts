import { env } from '../config/env';

export const imageUrl = (path: string) => `${env.imageBaseUrl}/${path}`;

export const price = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
