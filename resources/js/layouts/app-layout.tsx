import { Link, router, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    ChevronRight,
    ClipboardCheck,
    CreditCard,
    FileQuestion,
    GraduationCap,
    Layers,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    Settings,
    UserCheck,
    Users,
    X,
} from 'lucide-react';
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

export interface BreadcrumbItem {
    title: string;
    href: string;
}

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

interface SharedProps {
    auth: {
        user?: {
            id: number;
            name: string;
            email: string;
            type: 'admin' | 'teacher' | 'student' | 'parent';
            institution?: {
                id: number;
                name: string;
                currency: string;
            } | null;
        } | null;
    };
    [key: string]: unknown;
}

interface NestedLayoutContextValue {
    setBreadcrumbs: (items: BreadcrumbItem[]) => void;
}

const NestedLayoutContext = createContext<NestedLayoutContextValue | null>(null);

export default function AppLayout({ children, breadcrumbs = [] }: AppLayoutProps) {
    const parentLayout = useContext(NestedLayoutContext);
    const { url, props } = usePage<SharedProps>();
    const user = props.auth?.user;
    const institutionName = user?.institution?.name || 'Coaching SaaS';
    const [mobileOpen, setMobileOpen] = useState(false);
    const [childBreadcrumbs, setChildBreadcrumbs] = useState<BreadcrumbItem[]>([]);

    const updateChildBreadcrumbs = useCallback((items: BreadcrumbItem[]) => {
        setChildBreadcrumbs((prev) =>
            JSON.stringify(prev) === JSON.stringify(items) ? prev : items,
        );
    }, []);

    useEffect(() => {
        if (parentLayout) {
            parentLayout.setBreadcrumbs(breadcrumbs);
            return () => parentLayout.setBreadcrumbs([]);
        }
    }, [parentLayout, breadcrumbs]);

    // If an outer AppLayout already exists, forward breadcrumbs and render children directly
    if (parentLayout) {
        return <>{children}</>;
    }

    const activeBreadcrumbs = breadcrumbs.length > 0 ? breadcrumbs : childBreadcrumbs;

    const navigation = [
        { name: 'Command Center', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Students', href: '/students', icon: Users },
        { name: 'Parents', href: '/parents', icon: UserCheck },
        { name: 'Courses & Batches', href: '/batches', icon: Layers },
        { name: 'Class Schedule', href: '/schedules', icon: CalendarDays },
        { name: 'Attendance', href: '/attendance', icon: ClipboardCheck },
        { name: 'Exams & Bank', href: '/exams', icon: FileQuestion },
        { name: 'Fees & Invoices', href: '/invoices', icon: CreditCard },
        { name: 'Announcements', href: '/announcements', icon: Megaphone },
    ];

    const isActive = (href: string) => url === href || url.startsWith(`${href}/`);

    const handleLogout = () => {
        router.post('/logout');
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col justify-between bg-white dark:bg-gray-900">
            <div>
                {/* Institution Brand Header */}
                <div className="flex h-16 items-center gap-3 border-b border-gray-200 px-5 dark:border-gray-800">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                        <GraduationCap className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-900 dark:text-gray-100">
                            {institutionName}
                        </p>
                        <p className="truncate text-xs capitalize text-gray-500 dark:text-gray-400">
                            {user?.type || 'Admin'} Workspace
                        </p>
                    </div>
                </div>

                {/* Primary Navigation */}
                <nav className="space-y-1 px-3 py-4">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    active
                                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/60 dark:hover:text-gray-100'
                                }`}
                            >
                                <Icon
                                    className={`h-4 w-4 shrink-0 ${
                                        active
                                            ? 'text-indigo-600 dark:text-indigo-400'
                                            : 'text-gray-400 dark:text-gray-500'
                                    }`}
                                />
                                <span className="truncate">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Account & Logout Section */}
            <div className="border-t border-gray-200 p-3 dark:border-gray-800">
                <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {user?.name?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-gray-900 dark:text-gray-100">
                            {user?.name}
                        </p>
                        <p className="truncate text-[11px] text-gray-500 dark:text-gray-400">
                            {user?.email}
                        </p>
                    </div>
                </div>

                <div className="space-y-1">
                    <Link
                        href="/settings/profile"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                    >
                        <Settings className="h-4 w-4 text-gray-400" />
                        <span>Account Settings</span>
                    </Link>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <NestedLayoutContext.Provider value={{ setBreadcrumbs: updateChildBreadcrumbs }}>
            <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
                {/* Mobile Sidebar Overlay */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 flex lg:hidden">
                        <div
                            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                            onClick={() => setMobileOpen(false)}
                        />
                        <div className="relative flex w-64 max-w-xs flex-1 flex-col border-r border-gray-200 dark:border-gray-800">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="absolute right-3 top-4 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <X className="h-5 w-5" />
                            </button>
                            <SidebarContent />
                        </div>
                    </div>
                )}

                {/* Desktop Fixed Sidebar */}
                <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 lg:block dark:border-gray-800">
                    <SidebarContent />
                </aside>

                {/* Main Content Wrapper */}
                <div className="flex min-h-screen flex-col lg:pl-64">
                    {/* Top Breadcrumb Bar */}
                    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 dark:border-gray-800 dark:bg-gray-900/90">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <Menu className="h-5 w-5" />
                        </button>

                        <nav className="flex items-center gap-1.5 text-sm">
                            <Link
                                href="/dashboard"
                                className="font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                            >
                                {institutionName}
                            </Link>
                            {activeBreadcrumbs.map((crumb) => (
                                <div key={crumb.href} className="flex items-center gap-1.5">
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                    <Link
                                        href={crumb.href}
                                        className="font-semibold text-gray-900 dark:text-gray-100"
                                    >
                                        {crumb.title}
                                    </Link>
                                </div>
                            ))}
                        </nav>
                    </header>

                    {/* Page Body */}
                    <main className="flex-1">{children}</main>
                </div>
            </div>
        </NestedLayoutContext.Provider>
    );
}