import { Card, Typography } from '@mui/material';

/** A one-line "nothing here" for a phone list, in the same soft card as the rows. */
export function EmptyNote({ text }: { text: string }) {
  return (
    <Card sx={{ p: 3 }}>
      <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
        {text}
      </Typography>
    </Card>
  );
}
