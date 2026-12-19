import { ScreenId } from '../types';

export type AppPortalMode = 'customer' | 'admin-portal';

export const ADMIN_PORTAL_SCREENS: readonly ScreenId[] = [
  'admin-profile',
  'admin-console',
  'admin-kyc',
  'admin-markup',
  'supplier-portal',
] as const;

export function isAdminOnlyScreen(screen: ScreenId): boolean {
  return ADMIN_PORTAL_SCREENS.includes(screen);
}

function getEnvValue(key: string): string {
  try {
    const val = (import.meta as unknown as { env?: Record<string, unknown> }).env?.[key];
    return typeof val === 'string' ? val.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Determines whether the current webpage/hostname is running as the
 * dedicated Admin & Supplier Portal (custom domain or /admin, /supplier, /portal route)
 * versus the main Buyer / Customer application.
 */
export function getPortalMode(): AppPortalMode {
  if (typeof window === 'undefined') return 'customer';

  if (document.documentElement?.dataset?.portal === 'admin') {
    return 'admin-portal';
  }

  const hostname = window.location.hostname.trim().toLowerCase();
  const configuredHost = getEnvValue('VITE_ADMIN_PORTAL_HOST').toLowerCase();
  if (
    configuredHost &&
    (hostname === configuredHost || hostname === `www.${configuredHost}`)
  ) {
    return 'admin-portal';
  }

  if (
    hostname.startsWith('admin.') ||
    hostname.startsWith('supplier.') ||
    hostname.startsWith('portal.')
  ) {
    return 'admin-portal';
  }

  const pathname = window.location.pathname.toLowerCase();
  if (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/admin.html' ||
    pathname === '/supplier' ||
    pathname.startsWith('/supplier/') ||
    pathname === '/portal' ||
    pathname.startsWith('/portal/')
  ) {
    return 'admin-portal';
  }

  return 'customer';
}

export function isAdminPortalMode(): boolean {
  return getPortalMode() === 'admin-portal';
}

/**
 * Resolves the URL for the dedicated Admin & Supplier Portal webpage.
 * Set VITE_ADMIN_PORTAL_URL (e.g. https://admin.yourdomain.com) when hosted on a custom domain.
 */
export function getAdminPortalUrl(): string {
  const configured = getEnvValue('VITE_ADMIN_PORTAL_URL');
  if (configured) return configured;
  if (typeof window === 'undefined') return '/admin.html';
  return `${window.location.origin}/admin.html`;
}

/**
 * Resolves the URL for the main Buyer / Customer application.
 * Set VITE_CUSTOMER_APP_URL (e.g. https://app.yourdomain.com) when hosted on separate domains.
 */
export function getCustomerAppUrl(): string {
  const configured = getEnvValue('VITE_CUSTOMER_APP_URL');
  if (configured) return configured;
  if (typeof window === 'undefined') return '/';
  return `${window.location.origin}/`;
}
