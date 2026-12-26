import ApartmentOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import { useSession } from '../../components/auth/SessionProvider';
import { useQuery } from '../../components/query';
import { alertService } from '../../entities/alert/alert.service';
import { MANAGEMENT_KEY } from './transactions/use-submit';
import { AppShell, type NavItem } from '../../components/layout/AppShell';

const DASHBOARD: NavItem = { to: '/management', label: 'Dashboard', icon: <DashboardOutlinedIcon color="inherit" /> };
const WORK_QUEUE: NavItem = { to: '/management/work-queue', label: 'Tasks', icon: <ChecklistOutlinedIcon color="inherit" /> };

const PRICES: NavItem = { to: '/management/prices', label: 'Prices', icon: <SellOutlinedIcon color="inherit" /> };

const TRANSACTIONS: NavItem = { to: '/management/transactions', label: 'Transactions', icon: <ReceiptLongOutlinedIcon color="inherit" /> };

const OWNER_PAGES: NavItem[] = [
  { to: '/management/team', label: 'Team', icon: <PeopleOutlinedIcon color="inherit" /> },
  { to: '/management/organizations', label: 'Organizations', icon: <ApartmentOutlinedIcon color="inherit" /> },
  { to: '/management/history', label: 'History', icon: <HistoryOutlinedIcon color="inherit" /> },
];

/**
 * The Vouchline portal frame. Only the owner sees team, organizations and history:
 * those are owner-only actions, never permissions (CLAUDE.md sec. 5.6). Staff see
 * what their permissions allow, which grows with later slices. The backend enforces all of it.
 */
export function ManagementLayout() {
  const { session } = useSession();
  // The same request the Tasks page makes, so both share one cached answer. A failed request just shows no count.
  const tasks = useQuery({ queryKey: [MANAGEMENT_KEY, 'tasks'], queryFn: alertService.tasks, refetchInterval: 60_000 });
  const counts = tasks.data?.counts;
  const waiting = counts ? counts.awaitingVerification + counts.awaitingPublication + counts.overdueMonitoring + counts.openAlerts : undefined;
  const nav = session?.isOwner ? [DASHBOARD, TRANSACTIONS, PRICES, WORK_QUEUE, ...OWNER_PAGES] : [DASHBOARD, TRANSACTIONS, PRICES, WORK_QUEUE];
  return <AppShell nav={nav} bell={{ to: WORK_QUEUE.to, count: waiting, label: 'Tasks waiting for you' }} />;
}
