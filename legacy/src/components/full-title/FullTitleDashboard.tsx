import { useEffect, useState } from 'react';
import FullTitleHeader from '@/components/full-title/FullTitleHeader';
import FullTitleOverview from '@/components/full-title/FullTitleOverview';
import FullTitleNextSteps from '@/components/full-title/FullTitleNextSteps';
import AuditForm from '@/components/AuditForm';
import ResultsDashboard from '@/components/ResultsDashboard';
import { SampleReportCard } from '@/components/SampleReportCard';
import { SampleReportModal } from '@/components/SampleReportModal';
import SubscriptionPrompt from '@/components/SubscriptionPrompt';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import SubscriberWorkspace from '@/components/SubscriberWorkspace';
import FullTitleTabsNav from '@/components/full-title/FullTitleTabsNav';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

const FullTitleDashboard = () => {
  const [isLoading] = useState(false);
  const [userName] = useState<string>('Guest');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [showSubscriptionPrompt, setShowSubscriptionPrompt] = useState(false);
  const [sampleSavings, setSampleSavings] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [premiumSection, setPremiumSection] = useState<'audit' | 'workspace'>('workspace');

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tab') === 'audit') {
      setActiveTab('audit');
      setPremiumSection('workspace');
    }
    void supabase.auth.getSession().then(({ data }) => {
      const signedIn = Boolean(data.session);
      setIsLoggedIn(signedIn);
      setIsSubscribed(signedIn);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      const signedIn = Boolean(session);
      setIsLoggedIn(signedIn);
      setIsSubscribed(signedIn);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleViewSample = (savings: number) => {
    setSampleSavings(savings);
    setShowSampleModal(true);
  };

  const handleSubscribe = () => {
    setShowSubscriptionPrompt(true);
  };

  const handleTabChange = (value: string) => {
    // Gate the audit tab behind subscription
    if (value === 'audit' && !isSubscribed) {
      setShowSubscriptionPrompt(true);
      return;
    }
    setActiveTab(value);
  };

  const handleSubscriptionComplete = () => {
    setShowSubscriptionPrompt(false);
    setIsSubscribed(true);
    setActiveTab('audit');
    setPremiumSection('workspace');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-background">
      <FullTitleHeader
        userName={userName}
        isLoggedIn={isLoggedIn}
        isSubscribed={isSubscribed}
        onSubscribe={handleSubscribe}
        onHome={() => setActiveTab('overview')}
      />

      <main className="w-full min-w-0 max-w-full pb-10 pt-16 md:pt-20">
        <div className="w-full min-w-0 max-w-full">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full min-w-0 max-w-full">
            <TabsContent value="overview" className="mt-0 w-full min-w-0 max-w-full pb-8">
              <FullTitleOverview
                userName={userName}
                onNavigate={handleTabChange}
                isSubscribed={isSubscribed}
                onSubscribe={handleSubscribe}
              />
            </TabsContent>

            <TabsContent value="steps" className="mt-0">
              <FullTitleNextSteps
                onNavigate={handleTabChange}
                isSubscribed={isSubscribed}
                onSubscribe={handleSubscribe}
              />
            </TabsContent>

            <TabsContent value="sample" className="mt-0">
              <div className="px-4 py-8">
                <div className="mx-auto w-full min-w-0 max-w-2xl">
                  <SampleReportCard
                    onViewSample={handleViewSample}
                    onSubscribe={handleSubscribe}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="audit" className="mt-0 w-full min-w-0 max-w-full">
              {premiumSection === 'audit' ? <AuditForm onChat={() => setPremiumSection('workspace')} /> : <SubscriberWorkspace onBack={() => setPremiumSection('audit')} />}
            </TabsContent>

            <TabsContent value="results" className="mt-0 w-full min-w-0 max-w-full pb-8">
              <ResultsDashboard isSubscribed={isSubscribed} onSubscribe={handleSubscribe} onOpenAudit={() => handleTabChange('audit')} />
            </TabsContent>
            {activeTab !== 'overview' && (
              <div className="sticky bottom-0 z-40 -mx-0 border-t border-primary-foreground/10 bg-audit-navy-deep/95 px-4 py-3 backdrop-blur-md">
                <div className="mx-auto max-w-4xl">
                  <FullTitleTabsNav isSubscribed={isSubscribed} onSubscribe={handleSubscribe} showSubscribe={false} />
                </div>
              </div>
            )}
          </Tabs>
        </div>
      </main>

      {/* Modals */}
      <SampleReportModal
        isOpen={showSampleModal}
        onClose={() => setShowSampleModal(false)}
        onSubscribe={() => {
          setShowSampleModal(false);
          setShowSubscriptionPrompt(true);
        }}
      />

      <SubscriptionPrompt
        isOpen={showSubscriptionPrompt}
        onClose={() => setShowSubscriptionPrompt(false)}
        savingsAmount={sampleSavings}
        onSubscribe={handleSubscriptionComplete}
        isSampleReport={!isSubscribed}
      />
    </div>
  );
};

export default FullTitleDashboard;
