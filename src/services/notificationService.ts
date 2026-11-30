export type BrowserNotificationPermission =
  | NotificationPermission
  | 'unsupported';

let swRegistration: ServiceWorkerRegistration | null = null;

export async function registerNotificationServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    swRegistration = await navigator.serviceWorker.register('/sw.js');
    return swRegistration;
  } catch {
    return null;
  }
}

export function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function isWithinQuietHours(
  enabled: boolean,
  quietStart: string,
  quietEnd: string,
  now: Date = new Date()
): boolean {
  if (!enabled) return false;
  const [sh, sm] = quietStart.split(':').map(Number);
  const [eh, em] = quietEnd.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return false;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;

  if (startMins <= endMins) {
    return currentMins >= startMins && currentMins < endMins;
  }
  // Overnight quiet hours (e.g., 22:30 -> 07:00)
  return currentMins >= startMins || currentMins < endMins;
}

export async function showLevelUpNotification(params: {
  title: string;
  body: string;
  url?: string;
}): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    const reg =
      swRegistration ||
      (await navigator.serviceWorker?.getRegistration?.('/sw.js'));
    if (reg && 'showNotification' in reg) {
      await reg.showNotification(params.title, {
        body: params.body,
        tag: `levelup-${params.title}`,
        data: { url: params.url || '/' },
      });
      return true;
    }

    new Notification(params.title, { body: params.body });
    return true;
  } catch {
    return false;
  }
}
