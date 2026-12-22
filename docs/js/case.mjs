const app = document.querySelector('#app');
const loaders = {
  fasart: () => import('./edit.mjs'),
  biblioteca: () => import('./search.mjs'),
  investoria: () => import('./plot.mjs'),
  hub: () => import('./messages.mjs'),
  agenda: () => import('./shift.mjs'),
  entrevista: () => import('./interview.mjs'),
};
async function init() {
  try {
    app.setAttribute('aria-busy', 'true');
    app.textContent = '…';
    const module = await loaders[document.body.dataset.page]();
    await module.mount(app);
  } catch (e) {
    console.error(e);
    app.textContent =
      document.documentElement.lang === 'es'
        ? 'No se pudo cargar el ejemplo. Recarga la página para volver a intentarlo.'
        : 'Could not load the example. Reload the page to try again.';
  } finally {
    app.setAttribute('aria-busy', 'false');
  }
}
init();
