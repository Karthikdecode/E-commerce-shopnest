import { Box, Button, Chip, IconButton, Stack, Typography } from '@mui/material';
import { useEffect, useState, type ChangeEvent } from 'react';
import { imageUrl } from '../lib/format';

interface Props {
  files: File[];
  existingImages?: string[];
  error?: string;
  maxImages?: number;
  onFilesChange: (files: File[]) => void;
  onExistingChange?: (paths: string[]) => void;
}

/** Multi-file input with live previews before the form is submitted. */
export default function ImageUploader({
  files,
  existingImages = [],
  error,
  maxImages = 10,
  onFilesChange,
  onExistingChange,
}: Props) {
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (!files.length) {
      setPreviews([]);
      return;
    }
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  const totalCount = existingImages.length + files.length;
  const remaining = Math.max(0, maxImages - totalCount);

  function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!picked.length || remaining <= 0) return;
    onFilesChange([...files, ...picked.slice(0, remaining)]);
  }

  const thumbnails = [
    ...existingImages.map((path, index) => ({
      key: `existing-${path}-${index}`,
      src: imageUrl(path),
      onRemove: () => onExistingChange?.(existingImages.filter((_, i) => i !== index)),
    })),
    ...previews.map((url, index) => ({
      key: `new-${url}-${index}`,
      src: url,
      onRemove: () => onFilesChange(files.filter((_, i) => i !== index)),
    })),
  ];

  return (
    <Stack spacing={1.5} alignItems="flex-start">
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Button variant="outlined" component="label" disabled={remaining <= 0}>
          Choose images
          <input
            hidden
            multiple
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleSelect}
          />
        </Button>
        <Typography variant="caption" color="text.secondary">
          {totalCount}/{maxImages} selected
        </Typography>
      </Stack>

      {thumbnails.length > 0 && (
        <Stack direction="row" flexWrap="wrap" gap={1.5}>
          {thumbnails.map((item, index) => (
            <Box
              key={item.key}
              sx={{
                position: 'relative',
                width: 120,
                height: 120,
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box
                component="img"
                src={item.src}
                alt={`Preview ${index + 1}`}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <IconButton
                size="small"
                aria-label={`Remove image ${index + 1}`}
                onClick={item.onRemove}
                sx={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 24,
                  height: 24,
                  bgcolor: 'rgba(0,0,0,0.65)',
                  color: '#fff',
                  fontSize: 14,
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' },
                }}
              >
                ×
              </IconButton>
              {index === 0 && (
                <Chip
                  size="small"
                  label="Main"
                  color="primary"
                  sx={{ position: 'absolute', bottom: 4, left: 4, height: 20, fontSize: 11 }}
                />
              )}
            </Box>
          ))}
        </Stack>
      )}

      <Typography variant="caption" color={error ? 'error' : 'text.secondary'}>
        {error || `JPG, PNG or WEBP, up to 2 MB each (max ${maxImages} images)`}
      </Typography>
    </Stack>
  );
}
