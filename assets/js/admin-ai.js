// Admin: installs AI models one file at a time (each request downloads one file on the server).
document.querySelectorAll('[data-install]').forEach(btn => btn.addEventListener('click', async () => {
  const tr = btn.closest('tr'), st = tr.querySelector('[data-state]'), files = JSON.parse(tr.dataset.files), csrf = document.querySelector('[data-csrf]').value;
  btn.disabled = true;
  for (let i = 0; i < files.length; i++) {
    st.textContent = `Downloading ${i + 1} of ${files.length}: ${files[i]}…`;
    const body = new URLSearchParams({ model: tr.dataset.model, file: files[i], _csrf: csrf });
    const r = await fetch('/admin/ai/fetch', { method: 'POST', body, credentials: 'same-origin' }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) { st.textContent = 'Failed: ' + (j.error || 'network error') + '. Try again.'; btn.disabled = false; return; }
  }
  st.innerHTML = '<span class="pill pro">Installed</span>'; btn.remove();
}));
