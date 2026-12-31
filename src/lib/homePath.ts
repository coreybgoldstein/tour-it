/** Inside the iPhone app. */
export function inApp() {
  if (typeof window === "undefined") return false;
  return !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
}
/** The website opens on trips. The app still opens on courses, clips and games. */
export const homePath = () => (inApp() ? "/scout" : "/");
