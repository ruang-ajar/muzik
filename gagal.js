if (!window.IRAMA) { document.getElementById('gagal').hidden = false; document.getElementById('app').hidden = true; }
else if (/^https?:$/.test(location.protocol) && /\/index\.html$/.test(location.pathname)) history.replaceState(null, '', location.pathname.replace(/index\.html$/, '') + location.search + location.hash);
