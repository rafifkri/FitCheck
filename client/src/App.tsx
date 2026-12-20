import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { ErrorState, LoadingState, SyncBanner } from './components/DataState';
import { LemariDigitalScreen } from './components/LemariDigitalScreen';
import { LogOotdScreen } from './components/LogOotdScreen';
import { SplashScreen } from './components/SplashScreen';
import { StatistikWardrobeScreen } from './components/StatistikWardrobeScreen';
import { TambahItemModal } from './components/TambahItemModal';
import { useWardrobeStore } from './hooks/useWardrobeStore';
import { AppScreen } from './types/wardrobe';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<AppScreen>('splash');
  const [splashOpenCpw, setSplashOpenCpw] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    items,
    ootdLogs,
    metrics,
    isLoading,
    loadError,
    syncError,
    clearSyncError,
    reload,
    addItem,
    updateItemStatus,
    cycleItemStatus,
    deleteItem,
    saveOotdLog,
    deleteOotdLog,
  } = useWardrobeStore();

  const handleNavigate = (screen: AppScreen, options?: { openCpw?: boolean }) => {
    setSplashOpenCpw(Boolean(options?.openCpw));
    setActiveScreen(screen);
  };

  if (activeScreen === 'splash') {
    return (
      <SplashScreen
        key={splashOpenCpw ? 'splash-cpw' : 'splash-default'}
        onNavigate={(screen) => handleNavigate(screen)}
        initialShowCpw={splashOpenCpw}
      />
    );
  }

  return (
    <>
      <AppShell
        activeScreen={activeScreen}
        onNavigate={handleNavigate}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {syncError && <SyncBanner message={syncError} onDismiss={clearSyncError} />}

        {isLoading ? (
          <LoadingState />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={reload} />
        ) : (
          <>
            {activeScreen === 'lemari' && (
              <LemariDigitalScreen
                items={items}
                metrics={metrics}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                onCycleStatus={cycleItemStatus}
                onUpdateStatus={updateItemStatus}
                onDeleteItem={deleteItem}
                onOpenAddModal={() => setIsAddModalOpen(true)}
              />
            )}

            {activeScreen === 'ootd' && (
              <LogOotdScreen
                items={items}
                ootdLogs={ootdLogs}
                onSaveLog={saveOotdLog}
                onDeleteLog={deleteOotdLog}
              />
            )}

            {activeScreen === 'statistik' && (
              <StatistikWardrobeScreen items={items} metrics={metrics} />
            )}
          </>
        )}
      </AppShell>

      <TambahItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaveItem={async (newItem) => {
          await addItem(newItem);
          setActiveScreen('lemari');
        }}
      />
    </>
  );
}
