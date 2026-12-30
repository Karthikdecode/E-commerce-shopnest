import { masterdataApi } from '../api/admin';
import { useFetch } from './useFetch';

/** Values from the masterdata table: status dropdown and stock labels. */
export function useMasterdata() {
  const { data = [] } = useFetch(masterdataApi.list);

  const options = (domain: string) => data.filter((row) => row.domain === domain && row.is_active);

  function stockStatus(stock: number) {
    const rows = options('STOCK_STATUS');
    const limit = Number(rows.find((r) => r.key === 'LOW_STOCK')?.value ?? 5);
    const key = stock === 0 ? 'OUT_OF_STOCK' : stock <= limit ? 'LOW_STOCK' : 'IN_STOCK';
    const row = rows.find((r) => r.key === key);
    return { label: row?.display_text ?? '', color: chipColor(row?.color) };
  }

  return { options, stockStatus };
}

export function chipColor(color?: string | null) {
  return (['success', 'warning', 'error', 'info', 'primary'].includes(color ?? '') ? color : 'default') as
    'success' | 'warning' | 'error' | 'info' | 'primary' | 'default';
}
