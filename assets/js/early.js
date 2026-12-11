// Run before paint. Preferences are optional; blocked storage must not break pages.
try { const t=localStorage.getItem('bluecall-theme'); if(['light','dark'].includes(t))document.documentElement.dataset.theme=t; } catch {}
