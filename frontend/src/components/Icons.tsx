import { SvgIcon, type SvgIconProps } from '@mui/material';

// Small icons, so no extra icon package is needed.
const icon = (path: string) => (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d={path} />
  </SvgIcon>
);

export const PersonIcon = icon('M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z');
export const EmailIcon = icon('M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z');
export const LockIcon = icon(
  'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 2-2 2 2 0 0 1-2 2zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0z',
);
export const EyeIcon = icon(
  'M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zM12 17a5 5 0 1 1 5-5 5 5 0 0 1-5 5zm0-8a3 3 0 1 0 3 3 3 3 0 0 0-3-3z',
);
export const EyeOffIcon = icon(
  'M2.8 2.8 1.4 4.2l3.3 3.3A12 12 0 0 0 1 12c1.7 4.4 6 7.5 11 7.5a12 12 0 0 0 4.4-.8l3.4 3.4 1.4-1.4zM12 17a5 5 0 0 1-4.6-7l1.8 1.8V12a3 3 0 0 0 3 3h.2l1.7 1.7a5 5 0 0 1-2.1.3zm0-12.5a11 11 0 0 0-3.3.5l2.2 2.2A5 5 0 0 1 17 12v1.1l3.2 3.2A12 12 0 0 0 23 12c-1.7-4.4-6-7.5-11-7.5z',
);
