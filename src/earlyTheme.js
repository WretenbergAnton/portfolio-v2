// Ljust eller mörkt sätts före första bilden, så att sidan inte blinkar till i fel färger: det som
// valdes vid förra besöket, annars enhetens inställning (se theme.ts). Skriptet läggs in i <head>
// på båda sidorna när de byggs (vite.config.ts), så det körs som det står, utan att paketeras.
{
  let theme = null
  try {
    theme = localStorage.getItem('theme')
  } catch {
    // Lagringen är avstängd. Då gäller enhetens inställning.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  document.documentElement.dataset.theme = theme
}
