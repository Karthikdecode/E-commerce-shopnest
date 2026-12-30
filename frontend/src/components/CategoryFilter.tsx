import { List, ListItemButton, ListItemText, Typography } from '@mui/material';
import type { Product } from '../types';

interface Props {
  products: Product[];
  selected: string;
  onSelect: (name: string) => void;
}

/** Main categories with their sub-categories below them, like a shopping site. */
export default function CategoryFilter({ products, selected, onSelect }: Props) {
  const mainOf = (p: Product) => p.parent_category_name ?? p.category_name;
  const mains = [...new Set(products.map(mainOf))].sort();

  const item = (name: string, count: number, indent = 2) => (
    <ListItemButton key={name} selected={selected === name} onClick={() => onSelect(name)} sx={{ pl: indent }}>
      <ListItemText primary={`${name} (${count})`} />
    </ListItemButton>
  );

  return (
    <div>
      <Typography variant="subtitle2">Category</Typography>
      <List dense disablePadding>
        <ListItemButton selected={!selected} onClick={() => onSelect('')}>
          <ListItemText primary="All" />
        </ListItemButton>
        {mains.map((main) => {
          const inMain = products.filter((p) => mainOf(p) === main);
          const subs = [...new Set(inMain.filter((p) => p.parent_category_name).map((p) => p.category_name))].sort();
          return (
            <div key={main}>
              {item(main, inMain.length)}
              {subs.map((sub) => item(sub, inMain.filter((p) => p.category_name === sub).length, 4))}
            </div>
          );
        })}
      </List>
    </div>
  );
}
