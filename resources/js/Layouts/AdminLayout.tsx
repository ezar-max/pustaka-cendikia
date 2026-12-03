import type { ReactElement, ReactNode } from 'react';
import LibraryLayout from './LibraryLayout';

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps): ReactElement {
    return <LibraryLayout role="admin">{children}</LibraryLayout>;
}
