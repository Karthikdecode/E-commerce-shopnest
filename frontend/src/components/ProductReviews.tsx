import { Alert, Button, Divider, Rating, Stack, TextField, Typography } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ApiError } from '../api/client';
import { storeApi } from '../api/store';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import PageStates from './PageStates';

export default function ProductReviews({ productId }: { productId: number }) {
  const { user } = useAuth();
  const { data: reviews, setData: setReviews, error } = useFetch(() => storeApi.reviews(productId), String(productId));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [problem, setProblem] = useState('');

  async function save(event: FormEvent) {
    event.preventDefault();
    setProblem('');
    try {
      await storeApi.saveReview({ product_id: productId, rating, comment });
      setRating(0);
      setComment('');
      setReviews(await storeApi.reviews(productId));
    } catch (e) {
      const { message, fields } = e as ApiError;
      setProblem(Object.values(fields)[0] ?? message);
    }
  }

  if (!reviews) return <PageStates error={error} />;
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <Stack spacing={2} maxWidth={650}>
      {reviews.length > 0 && (
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h4">{average.toFixed(1)}</Typography>
          <Rating value={average} precision={0.5} readOnly />
          <Typography color="text.secondary">({reviews.length})</Typography>
        </Stack>
      )}

      {user?.user_type === 'CUSTOMER' && (
        <Stack component="form" spacing={1} alignItems="flex-start" onSubmit={save}>
          <Typography variant="subtitle2">Write a review</Typography>
          {problem && <Alert severity="error">{problem}</Alert>}
          <Rating value={rating} onChange={(_e, value) => setRating(value ?? 0)} />
          <TextField fullWidth multiline rows={2} label="Your review" value={comment} onChange={(e) => setComment(e.target.value)} />
          <Button type="submit" variant="contained">Submit review</Button>
        </Stack>
      )}
      {!user && <Typography><Link to="/login" state={{ from: `/product/${productId}` }}>Sign in</Link> to write a review.</Typography>}

      <Divider />
      {!reviews.length && <Typography color="text.secondary">No reviews yet.</Typography>}
      {reviews.map((review) => (
        <Stack key={review.user_id} spacing={0.5}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Rating value={review.rating} readOnly size="small" />
            <Typography variant="body2" fontWeight={700}>{review.name}</Typography>
            <Typography variant="caption" color="text.secondary">{new Date(review.created_at).toLocaleDateString('en-IN')}</Typography>
          </Stack>
          <Typography>{review.comment}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}
