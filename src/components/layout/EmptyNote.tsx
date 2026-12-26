import { Card, Typography } from '@mui/material';

/** A one-line "nothing here" for a phone list, in the same soft card as the rows. */
export function EmptyNote({ text }: { text: string }) {
  return (
    <Card sx={{ p: 3 }}>
      <Typography color="textSecondary" sx={{ textAlign: 'center' }}>
        {text}
      </Typography>
    </Card>
  );
}
