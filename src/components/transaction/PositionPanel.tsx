import { Typography } from '@mui/material';
import { RepaymentEntryType, type RepaymentEntry } from '../../entities/repayment/repayment.interface';
import type { Instalment } from '../../entities/schedule/schedule.interface';
import type { Position } from '../../entities/transaction/transaction.interface';
import { formatCalendarDate } from '../date-time';
import { CardSection, FactsPanel } from '../layout/CardSection';
import { RowMenu, type RowAction } from '../layout/DataView';
import { RecordList, RecordRow } from '../layout/RecordRow';
import { SectionCard } from '../layout/SectionCard';
import { StatusChip } from '../layout/StatusChip';
import { useMoney } from '../money';

interface Props {
  position: Position;
  /** A title for the card. Defaults to the investor's name. */
  title?: string;
  /** What this person may do with the position, such as recording a repayment or adding an instalment. */
  actions?: RowAction[];
  instalmentActions?: (instalment: Instalment) => RowAction[];
  ledgerActions?: (entry: RepaymentEntry) => RowAction[];
}

/**
 * One investor's position: capital, what has come back, what is outstanding (R15, R16), the instalments it is
 * due (R23) and its repayment ledger (R18). The same card serves staff, the investor and the investee.
 */
export function PositionPanel({ position, title, actions, instalmentActions, ledgerActions }: Props) {
  const { format } = useMoney();
  return (
    <SectionCard title={title ?? position.investorName} action={actions && actions.length > 0 ? <RowMenu actions={actions} /> : undefined}>
      <FactsPanel
        facts={[
          { label: 'Capital', value: format(position.capital) },
          { label: 'Repaid', value: format(position.repaid) },
          { label: 'Outstanding', value: format(position.outstanding) },
        ]}
      />

      <CardSection title="Repayment instalments">
        {position.instalments.length === 0 ? (
          <Typography color="textSecondary">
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
      </CardSection>

      <CardSection title="Repayments">
        {position.repayments.length === 0 ? (
          <Typography color="textSecondary">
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
      </CardSection>
    </SectionCard>
  );
}
