import { usePage } from '@inertiajs/react';
import type { ReactElement, ReactNode } from 'react';
import LibraryLayout from './LibraryLayout';

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps): ReactElement {
    const { props } = usePage<{ auth?: { user?: { role?: string } | null } }>();
    const role = props.auth?.user?.role === 'guru' ? 'guru' : 'admin';

    return <LibraryLayout role={role}>{children}</LibraryLayout>;
}
