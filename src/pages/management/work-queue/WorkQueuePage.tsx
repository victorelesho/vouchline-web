import ApartmentOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useSession } from '../../../components/auth/SessionProvider';
import { EmptyState } from '../../../components/layout/EmptyState';
import { PageHeader } from '../../../components/layout/PageHeader';

/** The first page: what needs attention. It fills up when transactions and monitoring arrive (slices 2 to 4). */
export function WorkQueuePage() {
  const { session } = useSession();
  return (
    <>
      <PageHeader title="Work queue" description="What needs your attention first." />
      <EmptyState
        icon={<InboxOutlinedIcon />}
        title="Nothing needs attention yet"
        text={
          session?.isOwner
            ? 'Reports to verify, overdue monitoring and open alerts appear here once transactions are added. To get started, bring your team and your first organizations on.'
            : 'Reports to verify, overdue monitoring and open alerts appear here once transactions are added.'
        }
        actions={
          session?.isOwner ? (
            <>
              <Button component={RouterLink} to="/management/team" variant="contained" startIcon={<PeopleOutlinedIcon color="inherit" />}>
                Invite a team member
              </Button>
              <Button component={RouterLink} to="/management/organizations" variant="outlined" startIcon={<ApartmentOutlinedIcon />}>
                Create an organization
              </Button>
            </>
          ) : undefined
        }
      />
    </>
  );
}
