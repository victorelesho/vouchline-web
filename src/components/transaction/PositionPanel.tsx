import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { RepaymentEntryType, type RepaymentEntry } from '../../entities/repayment/repayment.interface';
import type { Instalment } from '../../entities/schedule/schedule.interface';
import type { Position } from '../../entities/transaction/transaction.interface';
import { formatCalendarDate } from '../date-time';
import type { RowAction } from '../layout/DataView';
import { RecordList, RecordRow } from '../layout/RecordRow';
import { SectionCard } from '../layout/SectionCard';
import { StatusChip } from '../layout/StatusChip';
import { useMoney } from '../money';

interface Props {
  position: Position;
  /** A title for the card. Defaults to the investor's name. */
  title?: string;
  /** Buttons such as "Record repayment" and "Add instalment", for those allowed to use them. */
  action?: ReactNode;
  instalmentActions?: (instalment: Instalment) => RowAction[];
  ledgerActions?: (entry: RepaymentEntry) => RowAction[];
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  );
}

/**
 * One investor's position: capital, what has come back, what is outstanding (R15, R16), the instalments it is
 * due (R23) and its repayment ledger (R18). The same card serves staff, the investor and the investee.
 */
export function PositionPanel({ position, title, action, instalmentActions, ledgerActions }: Props) {
  const { format } = useMoney();
  return (
    <SectionCard title={title ?? position.investorName} action={action}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
        <Figure label="Capital" value={format(position.capital)} />
        <Figure label="Repaid" value={format(position.repaid)} />
        <Figure label="Outstanding" value={format(position.outstanding)} />
      </Box>

      <Box>
        <Typography variant="h3" component="h3" sx={{ mb: 0.5 }}>
          Repayment instalments
        </Typography>
        {position.instalments.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 1 }}>
            No instalments scheduled.
          </Typography>
        ) : (
          <RecordList label={`Instalments for ${position.investorName}`}>
            {position.instalments.map((instalment) => {
              const fullyPaid = instalment.paid.amount >= instalment.amount.amount;
              return (
                <RecordRow
                  key={instalment._id}
                  title={format(instalment.amount)}
                  detail={`Due ${formatCalendarDate(instalment.dueDate)}${instalment.paid.amount > 0 && !fullyPaid ? ` · ${format(instalment.paid)} paid` : ''}`}
                  trailing={
                    fullyPaid ? (
                      <StatusChip label="Paid" tone="success" />
                    ) : instalment.overdue ? (
                      <StatusChip label="Overdue" tone="warning" />
                    ) : (
                      <StatusChip label="Not yet due" tone="neutral" />
                    )
                  }
                  actions={instalmentActions?.(instalment)}
                />
              );
            })}
          </RecordList>
        )}
      </Box>

      <Box>
        <Typography variant="h3" component="h3" sx={{ mb: 0.5 }}>
          Repayments
        </Typography>
        {position.repayments.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 1 }}>
            Nothing repaid yet.
          </Typography>
        ) : (
          <RecordList label={`Repayments for ${position.investorName}`}>
            {position.repayments.map((entry) => (
              <RecordRow
                key={entry._id}
                title={`${entry.type === RepaymentEntryType.Reversal ? '−' : ''}${format(entry.amount)}`}
                detail={
                  entry.type === RepaymentEntryType.Reversal
                    ? `Reversal on ${formatCalendarDate(entry.repaymentDate)} · ${entry.reason ?? ''}`
                    : `Repayment on ${formatCalendarDate(entry.repaymentDate)}`
                }
                trailing={entry.reversed ? <StatusChip label="Reversed" tone="neutral" /> : undefined}
                actions={ledgerActions?.(entry)}
              />
            ))}
          </RecordList>
        )}
      </Box>
    </SectionCard>
  );
}
