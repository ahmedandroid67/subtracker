import { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const InstallPrompt = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [show, setShow] = useState(false);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        const isDismissed = localStorage.getItem('pwa-install-dismissed');
        if (isDismissed) return;

        const handler = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            setShow(true);
        };

        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setShow(false);
        }
        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setShow(false);
        setDismissed(true);
        localStorage.setItem('pwa-install-dismissed', '1');
    };

    if (!show || dismissed) return null;

    return (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-card border border-primary/30 rounded-2xl shadow-2xl shadow-primary/10 p-4 flex items-center gap-4">
                <div className="p-2.5 bg-primary/10 rounded-xl flex-shrink-0">
                    <Smartphone className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground">Install SubTracker</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Add to your home screen for quick access</p>
                </div>
                <button
                    onClick={handleInstall}
                    className="flex items-center gap-1.5 bg-primary hover:brightness-110 text-primary-foreground px-3 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0"
                >
                    <Download className="w-3.5 h-3.5" />
                    Install
                </button>
                <button
                    onClick={handleDismiss}
                    className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary/50 transition-all flex-shrink-0"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default InstallPrompt;
