'use client';

import { Toaster } from 'sonner';

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}
            <Toaster
                position="top-right"
                richColors
                closeButton
                toastOptions={{
                    style: {
                        background: 'var(--toast-bg)',
                        border: '1px solid var(--toast-border)',
                        color: 'var(--toast-text)',
                    },
                }}
            />
        </>
    );
}
