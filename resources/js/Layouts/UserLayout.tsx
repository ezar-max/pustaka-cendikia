import type { ReactElement, ReactNode } from 'react';
import LibraryLayout from './LibraryLayout';

type UserLayoutProps = {
    children: ReactNode;
};

export default function UserLayout({ children }: UserLayoutProps): ReactElement {
    return <LibraryLayout role="pengguna">{children}</LibraryLayout>;
}
