import { List, ListItemButton, ListItemText, Typography } from '@mui/material';

interface Props {
  title: string;
  names: string[]; // one entry per product, so repeats give the count
  selected: string;
  onSelect: (name: string) => void;
}

/** Left side filter like a shopping site: "Category" or "Brand" with product counts. */
export default function FilterList({ title, names, selected, onSelect }: Props) {
  const unique = [...new Set(names)].sort();

  return (
    <div>
      <Typography variant="subtitle2">{title}</Typography>
      <List dense disablePadding>
        <ListItemButton selected={!selected} onClick={() => onSelect('')}>
          <ListItemText primary="All" />
        </ListItemButton>
        {unique.map((name) => (
          <ListItemButton key={name} selected={selected === name} onClick={() => onSelect(name)}>
            <ListItemText primary={`${name} (${names.filter((n) => n === name).length})`} />
          </ListItemButton>
        ))}
      </List>
    </div>
  );
}
