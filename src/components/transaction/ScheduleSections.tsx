import { Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { MilestoneKind, type Milestone, type MonitoringDate } from '../../entities/schedule/schedule.interface';
import { formatCalendarDate } from '../date-time';
import { RecordList, RecordRow } from '../layout/RecordRow';
import type { RowAction } from '../layout/DataView';
import { SectionCard } from '../layout/SectionCard';
import { StatusChip } from '../layout/StatusChip';

const KIND_LABEL: Record<MilestoneKind, string> = {
  [MilestoneKind.Procurement]: 'Procurement',
  [MilestoneKind.Sale]: 'Sale',
  [MilestoneKind.Other]: 'Other',
};

interface Props {
  milestones: Milestone[];
  monitoringDates: MonitoringDate[];
  milestoneActions?: (milestone: Milestone) => RowAction[];
  dateActions?: (date: MonitoringDate) => RowAction[];
  /** Buttons for the people who may change the plan. */
  milestoneAction?: ReactNode;
  dateAction?: ReactNode;
}

function Empty({ text }: { text: string }) {
  return (
    <Typography color="text.secondary" sx={{ py: 1 }}>
      {text}
    </Typography>
  );
}

/** The dated plan of a transaction: milestones (R20, R22, R37) and monitoring visits (R38). */
export function ScheduleSections({ milestones, monitoringDates, milestoneActions, dateActions, milestoneAction, dateAction }: Props) {
  return (
    <>
      <SectionCard title="Milestones" description="Steps in the plan. A milestone counts as met only when a published report says so." action={milestoneAction}>
        {milestones.length === 0 ? (
          <Empty text="No milestones yet." />
        ) : (
          <RecordList label="Milestones">
            {milestones.map((milestone) => (
              <RecordRow
                key={milestone._id}
                title={milestone.name}
                detail={`${KIND_LABEL[milestone.kind]} · due ${formatCalendarDate(milestone.dueDate)}`}
                trailing={
                  milestone.met ? (
                    <StatusChip label="Met" tone="success" />
                  ) : milestone.overdue ? (
                    <StatusChip label="Overdue" tone="warning" />
                  ) : (
                    <StatusChip label="Not met yet" tone="neutral" />
                  )
                }
                actions={milestoneActions?.(milestone)}
              />
            ))}
          </RecordList>
        )}
      </SectionCard>
      <SectionCard title="Monitoring visits" description="Dates Vouchline plans to visit and report." action={dateAction}>
        {monitoringDates.length === 0 ? (
          <Empty text="No visits scheduled yet." />
        ) : (
          <RecordList label="Monitoring visits">
            {monitoringDates.map((date) => (
              <RecordRow
                key={date._id}
                title={formatCalendarDate(date.scheduledDate)}
                trailing={
                  date.done ? (
                    <StatusChip label="Done" tone="success" />
                  ) : date.overdue ? (
                    <StatusChip label="Overdue" tone="warning" />
                  ) : (
                    <StatusChip label="Scheduled" tone="neutral" />
                  )
                }
                actions={dateActions?.(date)}
              />
            ))}
          </RecordList>
        )}
      </SectionCard>
    </>
  );
}
