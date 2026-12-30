import { Box, Step, StepLabel, Stepper, Typography } from '@mui/material';
import { useMasterdata } from '../hooks/useMasterdata';
import { ORDER_COLORS } from '../lib/orderColors';
import type { Order } from '../types';

/** Every status of an order with the date and time it happened. */
export default function OrderTimeline({ order }: { order: Order }) {
  const { options } = useMasterdata();
  const statuses = options('ORDER_STATUS');
  const done = (order.history ?? []).map((h) => h.status);

  // A cancelled order shows only what really happened. Otherwise show all steps, including the coming ones.
  const steps = order.status === 'CANCELLED' ? done : statuses.filter((s) => s.key !== 'CANCELLED').map((s) => s.key);
  const current = steps.indexOf(order.status);

  return (
    <Stepper alternativeLabel activeStep={current + 1} sx={{ py: 1 }}>
      {steps.map((key, index) => {
        const at = order.history?.find((h) => h.status === key)?.at;
        const reached = index <= current;
        const color = reached ? ORDER_COLORS[key] : '#bdbdbd'; // grey until it happens
        // The round icon of the step, in the status colour.
        const dot = () => (
          <Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: color, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700 }}>
            {key === 'CANCELLED' ? '✕' : reached ? '✓' : index + 1}
          </Box>
        );
        return (
          <Step key={key} completed={reached}>
            <StepLabel StepIconComponent={dot}>
              <Typography variant="body2" fontWeight={reached ? 700 : 400} color={reached ? color : 'text.secondary'}>
                {statuses.find((s) => s.key === key)?.display_text ?? key}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {at ? new Date(at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : reached ? 'Time not recorded' : 'Waiting'}
              </Typography>
            </StepLabel>
          </Step>
        );
      })}
    </Stepper>
  );
}
