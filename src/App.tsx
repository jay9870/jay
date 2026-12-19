import React from 'react';
import { AdminChatDrawer } from './components/AdminChatDrawer';
import { CertPreviewModal } from './components/CertPreviewModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HoldDurationModal } from './components/HoldDurationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { isAdminPortalMode } from './config/portalConfig';
import { AppProvider, useApp } from './context/AppContext';
import { AdminConsoleScreen } from './screens/AdminConsoleScreen';
import { AdminKycApprovalsScreen } from './screens/AdminKycApprovalsScreen';
import { AdminMarkupScreen } from './screens/AdminMarkupScreen';
import { AdminProfileScreen } from './screens/AdminProfileScreen';
import { BagScreen } from './screens/BagScreen';
import { CompanySettingsScreen } from './screens/CompanySettingsScreen';
import { ContactUsScreen } from './screens/ContactUsScreen';
import { CustomerProfileScreen } from './screens/CustomerProfileScreen';
import { DiamondDetailScreen } from './screens/DiamondDetailScreen';
import { DiamondInventoryScreen } from './screens/DiamondInventoryScreen';
import { DiamondSearchCriteriaScreen } from './screens/DiamondSearchCriteriaScreen';
import { GemsInventoryScreen } from './screens/GemsInventoryScreen';
import { GemsSearchCriteriaScreen } from './screens/GemsSearchCriteriaScreen';
import { GemstoneDetailScreen } from './screens/GemstoneDetailScreen';
import { JewelleryDetailScreen } from './screens/JewelleryDetailScreen';
import { JewelleryInventoryScreen } from './screens/JewelleryInventoryScreen';
import { JewellerySearchCriteriaScreen } from './screens/JewellerySearchCriteriaScreen';
import { KycVerificationScreen } from './screens/KycVerificationScreen';
import { MemosConsignmentsScreen } from './screens/MemosConsignmentsScreen';
import { PortalSignInScreen } from './screens/PortalSignInScreen';
import { SignInScreen } from './screens/SignInScreen';
import { SupplierPortalScreen } from './screens/SupplierPortalScreen';
import { WatchlistScreen } from './screens/WatchlistScreen';

const AppRouter: React.FC = () => {
  const { screen, toast } = useApp();
  const isPortal = isAdminPortalMode();

  const renderScreen = () => {
    switch (screen) {
      case 'sign-in':
        return isPortal ? <PortalSignInScreen /> : <SignInScreen />;
      case 'kyc-verification':
        return isPortal ? <PortalSignInScreen /> : <KycVerificationScreen />;
      case 'contact-us':
        return <ContactUsScreen />;
      case 'diamond-search-criteria':
        return <DiamondSearchCriteriaScreen />;
      case 'diamond-inventory':
        return <DiamondInventoryScreen />;
      case 'diamond-detail':
        return <DiamondDetailScreen />;
      case 'gems-search-criteria':
        return <GemsSearchCriteriaScreen />;
      case 'gems-inventory':
        return <GemsInventoryScreen />;
      case 'gemstone-detail':
        return <GemstoneDetailScreen />;
      case 'jewellery-search-criteria':
        return <JewellerySearchCriteriaScreen />;
      case 'jewellery-inventory':
        return <JewelleryInventoryScreen />;
      case 'jewellery-detail':
        return <JewelleryDetailScreen />;
      case 'memos':
        return <MemosConsignmentsScreen />;
      case 'customer-profile':
        return <CustomerProfileScreen />;
      case 'company-settings':
        return <CompanySettingsScreen />;
      case 'watchlist':
        return <WatchlistScreen />;
      case 'bag':
        return <BagScreen />;
      case 'admin-profile':
        return isPortal ? <AdminProfileScreen /> : <SignInScreen />;
      case 'admin-console':
        return isPortal ? <AdminConsoleScreen /> : <SignInScreen />;
      case 'admin-kyc':
        return isPortal ? <AdminKycApprovalsScreen /> : <SignInScreen />;
      case 'admin-markup':
        return isPortal ? <AdminMarkupScreen /> : <SignInScreen />;
      case 'supplier-portal':
        return isPortal ? <SupplierPortalScreen /> : <SignInScreen />;
      default:
        return isPortal ? <PortalSignInScreen /> : <SignInScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-light-background text-light-on-background font-body antialiased">
      {renderScreen()}
      <HoldDurationModal />
      <AdminChatDrawer />
      <CertPreviewModal />
      <OfflineIndicator />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-sm px-4 py-2.5 rounded-md bg-light-on-surface text-light-surface font-label text-label-md shadow-lg text-center pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
