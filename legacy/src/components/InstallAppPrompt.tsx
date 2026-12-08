import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Download, Share2, PlusSquare, X, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  prompt(): Promise<void>;
}

const isIOs = () => {
  if (typeof window === 'undefined') return false;
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
};

const isAndroid = () => {
  if (typeof window === 'undefined') return false;
  return /android/.test(window.navigator.userAgent.toLowerCase());
};

const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window.navigator as any).standalone === true
  );
};

const InstallAppPrompt = () => {
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  if (installed) return null;

  const iOS = isIOs();
  const android = isAndroid();
  const canNativeInstall = Boolean(deferredPrompt) || android;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="group mt-6 inline-flex h-auto min-h-11 w-full max-w-full items-center justify-center gap-2 whitespace-normal rounded-lg border border-audit-green/40 bg-audit-navy-deep/80 px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-audit backdrop-blur-md transition hover:border-audit-green hover:bg-audit-navy-deep sm:w-auto"
        >
          <Download className="h-4 w-4 text-audit-green" />
          Install app icon to your phone's desktop
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[calc(100dvh-1.5rem)] max-w-md overflow-y-auto overflow-x-hidden border-audit-navy/20 bg-background text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-audit-navy">
            <Download className="h-5 w-5 text-audit-green" />
            Install Utility Audit Pro
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Add this app to your home screen for quick access.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-4">
          {iOS && (
            <div className="rounded-lg border border-audit-navy/10 bg-audit-surface-soft p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-audit-navy">
                <Share2 className="h-4 w-4 text-audit-green" />
                iPhone / iPad
              </h4>
              <ol className="ml-4 list-decimal space-y-2 text-sm text-foreground/90">
                <li>Tap the <Share2 className="inline h-4 w-4 text-audit-green" /> <strong>Share</strong> button in Safari's toolbar.</li>
                <li>Scroll down and tap <PlusSquare className="inline h-4 w-4 text-audit-green" /> <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top-right corner.</li>
              </ol>
            </div>
          )}

          {android && (
            <div className="rounded-lg border border-audit-navy/10 bg-audit-surface-soft p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-audit-navy">
                <PlusSquare className="h-4 w-4 text-audit-green" />
                Android
              </h4>
              {canNativeInstall ? (
                <>
                  <p className="mb-3 text-sm text-foreground/90">
                    Tap the button below to install the app directly.
                  </p>
                  <Button
                    type="button"
                    onClick={handleInstall}
                    className="w-full bg-audit-green text-primary-foreground shadow-audit hover:bg-audit-green-deep"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Install app now
                  </Button>
                </>
              ) : (
                <ol className="ml-4 list-decimal space-y-2 text-sm text-foreground/90">
                  <li>Tap the menu (⋮) in your browser.</li>
                  <li>Select <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li>
                  <li>Follow the prompts to confirm.</li>
                </ol>
              )}
            </div>
          )}

          {!iOS && !android && (
            <div className="rounded-lg border border-audit-navy/10 bg-audit-surface-soft p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-audit-navy">
                <CheckCircle2 className="h-4 w-4 text-audit-green" />
                Your device
              </h4>
              <p className="text-sm text-foreground/90">
                Open your browser menu and look for <strong>Install app</strong>, <strong>Add to Home screen</strong>, or <strong>Install Utility Audit Pro</strong>.
              </p>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(false)}
          className="mt-2 w-full border-audit-navy/20 text-audit-navy hover:bg-audit-surface-soft"
        >
          <X className="mr-2 h-4 w-4" />
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default InstallAppPrompt;
