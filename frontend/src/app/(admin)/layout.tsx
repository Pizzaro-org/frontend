export const dynamic = 'force-dynamic';
import type { Metadata } from 'next';
import '@fontsource-variable/open-sans';
import '@/app/globals.scss';
import ModalProvider from '@/providers/ModalProvider';
import { getServerSession } from 'next-auth';
import { adminAuthOptions } from '@/lib/auth/admin';
import AdminProvider from '@/providers/AdminProvider';

export const metadata: Metadata = {
    title: 'Pizzaro Admin',
    description: 'Pizzaro App',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const session = await getServerSession(adminAuthOptions);

    return (
        <html lang="ru" className="open-sans">
            <body>
                <AdminProvider session={session}>
                    <ModalProvider>
                        {children}
                    </ModalProvider>
                </AdminProvider>
            </body>
        </html>
    );
}
