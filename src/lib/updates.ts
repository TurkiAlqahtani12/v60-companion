/**
 * Show a new version as soon as it is downloaded, instead of on the next launch.
 * Never reloads during a brew or while a form is open; it waits until that is over.
 */
export function watchForUpdates() {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  let hadVersion = !!sw.controller;
  let pending = false;
  const apply = () => {
    if (pending && !location.hash.startsWith('#/go') && !document.querySelector('.scrim')) {
      pending = false;
      location.reload();
    }
  };
  sw.addEventListener('controllerchange', () => {
    if (hadVersion) { pending = true; apply(); }
    hadVersion = true; // the first install is not an update
  });
  window.addEventListener('hashchange', () => setTimeout(apply, 300));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    apply();
    sw.getRegistration().then((r) => r?.update()).catch(() => {}); // offline is fine
  });
}
