import { Alert, Box, Button, Skeleton } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { ResponsiveDialog } from '../layout/ResponsiveDialog';
import { describeError } from '../http';
import type { Evidence } from '../../entities/report/report.interface';
import { formatFileSize } from './file-size';

interface Props {
  /** The evidence to show; `null` keeps the viewer closed. */
  evidence: Evidence | null;
  /** Reads the file through the backend, which checks access every time. There is no public link. */
  load: (evidence: Evidence) => Promise<Blob>;
  onClose: () => void;
}

/** Shows a PDF or an image inside the app. The file is read with the signed-in session and kept only in memory. */
export function EvidenceViewer({ evidence, load, onClose }: Props) {
  return evidence ? <Viewer evidence={evidence} load={load} onClose={onClose} /> : null;
}

function Viewer({ evidence, load, onClose }: { evidence: Evidence; load: Props['load']; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The caller may pass a new function on every render; the file is read once per piece of evidence.
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;
    loadRef.current(evidence).then(
      (blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      },
      (failure: unknown) => {
        if (!cancelled) setError(describeError(failure));
      },
    );
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [evidence]);

  return (
    <ResponsiveDialog open onClose={onClose} title={evidence.fileName} description={formatFileSize(evidence.sizeBytes)} size="md">
      {error ? <Alert severity="error">{error}</Alert> : null}
      {!url && !error ? <Skeleton variant="rounded" height={360} /> : null}
      {url ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {evidence.contentType === 'application/pdf' ? (
            <Box component="iframe" src={url} title={evidence.fileName} sx={{ width: '100%', height: { xs: '60dvh', sm: '70dvh' }, border: 0, borderRadius: 1 }} />
          ) : (
            <Box component="img" src={url} alt={evidence.fileName} sx={{ width: '100%', maxHeight: '70dvh', objectFit: 'contain', borderRadius: 1 }} />
          )}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button component="a" href={url} download={evidence.fileName}>
              Download
            </Button>
          </Box>
        </Box>
      ) : null}
    </ResponsiveDialog>
  );
}
