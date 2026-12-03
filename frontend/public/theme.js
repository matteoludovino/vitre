// The stored theme, applied before the first paint so a dark page never flashes white. A file,
// not an inline script, so the Content-Security-Policy can keep script-src 'self'.
try {
  var choice = localStorage.getItem('vitre-theme');
  var dark = choice === 'dark' || (choice !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
} catch (e) {
  document.documentElement.dataset.theme = 'light';
}
