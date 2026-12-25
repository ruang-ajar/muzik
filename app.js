(function () {
  'use strict';
  if (!window.IRAMA) return;
  var $ = function (id) { return document.getElementById(id); };
  var D = window.IRAMA, tahun, B, unitPilih = '', pilih = [], kini = null, audio = $('audio');
  var tahunAda = Object.keys(D);

  function el(tag, kelas, teks) { var e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-–\s]+/g, ' '); }
  function fail(p) { return 'hal/t' + tahun + '-' + ('0' + p.no).slice(-2) + '.png'; }
  function kecil(p) { return fail(p).replace('.png', 'k.png'); }
  function cariHal(no) { return B.hal.filter(function (p) { return p.no === no; })[0]; }

  /* ---------- senarai ---------- */
  function binaTahun() {
    $('tahun').textContent = '';
    tahunAda.forEach(function (t) {
      var b = el('button', '', 'Tahun ' + t);
      b.setAttribute('aria-pressed', t === tahun);
      b.onclick = function () { location.hash = t; };
      $('tahun').append(b);
    });
  }
  function setTahun(t) {
    tahun = t; B = D[t]; unitPilih = ''; pilih = []; $('q').value = ''; $('adaAudio').checked = false;
    B.hal.forEach(function (p) { p._c = norm([p.tajuk, p.unitNama, p.teks, p.sp.join(' '), p.tag.join(' ')].join(' ')); });
    binaTahun();
    var s = $('sp'); s.textContent = '';
    s.append(new Option('Semua Standard Pembelajaran', ''));
    Object.keys(B.sp).forEach(function (k) {
      if (B.hal.some(function (p) { return p.sp.indexOf(k) >= 0; })) s.append(new Option(k + '  ' + B.sp[k], k));
    });
    var u = $('unit'); u.textContent = '';
    [['', 'Semua']].concat(B.unit).forEach(function (x) {
      var b = el('button', '', x[1]); b.dataset.u = x[0];
      b.onclick = function () { unitPilih = x[0]; lukis(); };
      u.append(b);
    });
    var g = $('bahan'); g.textContent = '';
    B.bahan.forEach(function (x) { var a = el('a', '', x[0]); a.href = x[1]; a.target = '_blank'; a.rel = 'noopener'; g.append(a); });
    lukis(); troli();
  }
  function lukis() {
    var kata = norm($('q').value).trim().split(' ').filter(Boolean), sp = $('sp').value, au = $('adaAudio').checked;
    var h = B.hal.filter(function (p) {
      return (!unitPilih || p.unit === unitPilih) && (!sp || p.sp.indexOf(sp) >= 0) && (!au || p.trek.length) &&
        kata.every(function (k) { return p._c.indexOf(k) >= 0; });
    });
    Array.prototype.forEach.call($('unit').children, function (b) { b.setAttribute('aria-pressed', b.dataset.u === unitPilih); });
    var tapis = kata.length || sp || au || unitPilih;
    $('kira').textContent = h.length ? h.length + ' halaman' : 'Tiada halaman yang sepadan. Cuba perkataan lain atau kosongkan carian.';
    $('kosong').hidden = !tapis;
    var s = $('senarai'); s.textContent = '';
    B.unit.forEach(function (x) {
      var hu = h.filter(function (p) { return p.unit === x[0]; });
      if (!hu.length) return;
      var sec = el('section', 'kumpUnit'), g = el('div', 'grid');
      sec.append(el('h2', '', x[1]), g);
      hu.forEach(function (p) { g.append(kad(p)); });
      s.append(sec);
    });
  }
  function kad(p) {
    var k = el('article', 'kad'), b = el('button', 'buka'), im = el('img'), isi = el('span', 'isi');
    im.src = kecil(p); im.alt = ''; im.loading = 'lazy';
    isi.append(el('span', 'tj', p.tajuk), el('span', 'kt', 'Halaman ' + p.no + (p.trek.length ? ' · ' + p.trek.length + ' audio' : '')));
    if (p.sp.length) isi.append(el('span', 'kt', 'SP ' + p.sp.join(', ')));
    b.append(im, isi);
    b.onclick = function () { location.hash = tahun + '/' + p.no; };
    var l = el('label', 'semak'), c = el('input'); c.type = 'checkbox'; c.checked = pilih.indexOf(p.no) >= 0;
    k.classList.toggle('pilih', c.checked);
    c.onchange = function () {
      if (c.checked) pilih.push(p.no); else pilih = pilih.filter(function (n) { return n !== p.no; });
      pilih.sort(function (a, z) { return a - z; });
      k.classList.toggle('pilih', c.checked); troli();
    };
    l.append(c, 'Pilih untuk cetak'); k.append(b, l);
    return k;
  }

  /* ---------- cetak: imej dimuatkan SEBELUM klik, kerana Safari hanya benarkan print() terus dalam klik ---------- */
  var giliran = 0;
  function sediaKertas(nos, butang, label) {
    var g = ++giliran, k = $('kertas'); k.textContent = '';
    document.body.classList.toggle('adaKertas', nos.length > 0);
    if (!nos.length) return;
    butang.disabled = true; butang.textContent = 'Menyediakan…';
    var gagal = 0;
    Promise.all(nos.map(function (n) {
      return new Promise(function (ok) {
        var im = new Image(); im.alt = '';
        im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(ok, ok); };
        im.onerror = function () { gagal++; ok(); };
        im.src = fail(cariHal(n)); k.append(im);
      });
    })).then(function () {
      if (g !== giliran) return;
      butang.disabled = gagal > 0;
      butang.textContent = gagal ? 'Halaman gagal dimuatkan' : label;
    });
  }
  function cetak() { window.print(); }
  function troli() {
    var n = pilih.length;
    $('troli').hidden = !n;
    $('troliKira').textContent = n + ' halaman dipilih';
    if (!kini) sediaKertas(pilih, $('troliCetak'), 'Cetak');
  }
  $('cetak').onclick = cetak; $('troliCetak').onclick = cetak;
  $('troliBatal').onclick = function () { pilih = []; lukis(); troli(); };

  /* ---------- paparan ---------- */
  function buka(p) {
    hentiAudio(); kini = p;
    $('app').hidden = true; $('papar').hidden = false;
    $('gambar').src = fail(p); $('gambar').alt = 'Halaman ' + p.no + ': ' + p.tajuk;
    pentas.scrollTop = 0;
    $('iUnit').textContent = 'Tahun ' + tahun + ' · ' + p.unitNama; $('iTajuk').textContent = p.tajuk;
    $('iMod').textContent = p.mod || '';
    var ul = $('iSp'); ul.textContent = '';
    p.sp.forEach(function (s) { var li = el('li'); li.append(el('b', '', s + ' '), B.sp[s]); ul.append(li); });
    ul.previousElementSibling.hidden = !p.sp.length;
    $('iPen').textContent = p.tag.join(', '); $('iPenH').hidden = !p.tag.length;
    $('skema').hidden = !p.skema; if (p.skema) $('skema').href = p.skema;
    var i = B.hal.indexOf(p);
    $('sebelum').disabled = i === 0; $('lepas').disabled = i === B.hal.length - 1;
    $('no').textContent = 'Halaman ' + p.no;
    $('pemain').hidden = !p.trek.length; $('tiadaAudio').hidden = !!p.trek.length;
    var t = $('trek'); t.textContent = '';
    p.trek.forEach(function (x, j) { t.append(new Option(x.nama + ' (' + x.bpm + ' dpm)', j)); });
    if (p.trek.length) pasangTrek();
    sediaKertas([p.no], $('cetak'), 'Cetak halaman ini');
    pasangZum(zi, true);
    document.title = p.tajuk + ' · Irama Ceria';
    var n = B.hal[i + 1]; if (n) new Image().src = fail(n);
  }
  function tutup() {
    hentiAudio(); keluarPenuh(); pasangZum(0); kini = null;
    $('papar').hidden = true; $('app').hidden = false; document.title = 'Irama Ceria: bahan PdP Muzik';
    troli();
  }
  function lompat(d) { var p = B.hal[B.hal.indexOf(kini) + d]; if (p) location.replace('#' + tahun + '/' + p.no); }
  $('sebelum').onclick = function () { lompat(-1); };
  $('lepas').onclick = function () { lompat(1); };
  $('tutup').onclick = function () { location.hash = tahun; };
  /* ---------- zum: 100% = seluruh halaman muat skrin; hingga 300% dengan skrol / seret ---------- */
  var ZUM = [1, 1.5, 2, 2.5, 3], zi = 0, pentas = $('pentas'), seret = null;
  function lebarMuat() { return Math.min(pentas.clientWidth - 24, (pentas.clientHeight - 24) * 595.28 / 841.89); }
  function pasangZum(i, mula) {
    var sw = pentas.scrollWidth, sh = pentas.scrollHeight;
    var cx = (pentas.scrollLeft + pentas.clientWidth / 2) / sw, cy = (pentas.scrollTop + pentas.clientHeight / 2) / sh;
    var dari = ZUM[zi];
    zi = Math.max(0, Math.min(ZUM.length - 1, i));
    var z = ZUM[zi], im = $('gambar');
    pentas.classList.toggle('zum', z > 1);
    im.style.width = z > 1 ? Math.round(lebarMuat() * z) + 'px' : '';
    $('zumAsal').textContent = Math.round(z * 100) + '%';
    $('zumK').disabled = zi === 0; $('zumB').disabled = zi === ZUM.length - 1;
    if (z > 1) {
      pentas.scrollLeft = (mula || dari === 1 ? 0.5 : cx) * pentas.scrollWidth - pentas.clientWidth / 2;
      pentas.scrollTop = mula || dari === 1 ? 0 : cy * pentas.scrollHeight - pentas.clientHeight / 2;
    }
  }
  $('zumB').onclick = function () { pasangZum(zi + 1); };
  $('zumK').onclick = function () { pasangZum(zi - 1); };
  $('zumAsal').onclick = function () { pasangZum(0); };
  window.addEventListener('resize', function () { if (kini) pasangZum(zi); });
  pentas.addEventListener('pointerdown', function (e) {
    if (!zi || e.pointerType !== 'mouse' || e.button) return;
    e.preventDefault(); pentas.focus(); pentas.setPointerCapture(e.pointerId);
    seret = { x: e.clientX + pentas.scrollLeft, y: e.clientY + pentas.scrollTop };
  });
  pentas.addEventListener('pointermove', function (e) { if (seret) { pentas.scrollLeft = seret.x - e.clientX; pentas.scrollTop = seret.y - e.clientY; } });
  ['pointerup', 'pointercancel'].forEach(function (n) { pentas.addEventListener(n, function () { seret = null; }); });
  function penuhKini() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function fokus(on) { $('papar').classList.toggle('fokus', on); $('penuh').textContent = on ? 'Tutup skrin penuh' : 'Skrin penuh'; }
  function keluarPenuh() { if (penuhKini()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); fokus(false); }
  $('penuh').onclick = function () {
    if ($('papar').classList.contains('fokus')) { keluarPenuh(); return; }
    fokus(true);
    var e = $('papar'), f = e.requestFullscreen || e.webkitRequestFullscreen;
    if (f) { var r = f.call(e); if (r && r.catch) r.catch(function () {}); }
  };
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { if (!penuhKini()) fokus(false); }); });

  /* ---------- audio ---------- */
  function pasangTrek() {
    var x = kini.trek[+$('trek').value];
    audio.src = 'audio/' + x.fail; audio.playbackRate = audio.defaultPlaybackRate = +$('laju').value;
    audio.preservesPitch = audio.webkitPreservesPitch = true;
    audio.volume = 1; audio.muted = false; $('ralatAudio').hidden = true; $('jam').textContent = '0:00'; $('masa').value = 0; $('main').textContent = 'Main'; $('iNota').textContent = x.nota ? 'Nota audio: ' + x.nota : '';
  }
  function hentiAudio() { audio.pause(); audio.removeAttribute('src'); $('iNota').textContent = ''; }
  function ralat() {
    var r = $('ralatAudio'); r.hidden = false;
    r.textContent = 'Audio tidak dapat dimainkan. Buka index.html dalam Safari atau Chrome, dan pastikan folder "audio" ada di sebelahnya.';
  }
  function jam() {
    function m(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    $('jam').textContent = m(audio.currentTime) + (audio.duration ? ' / ' + m(audio.duration) : '');
  }
  audio.addEventListener('error', function () { if (audio.getAttribute('src')) ralat(); });
  audio.addEventListener('timeupdate', jam); audio.addEventListener('loadedmetadata', jam);
  function togol() {
    if (!kini || !kini.trek.length) return;
    if (audio.paused) audio.play().then(function () { $('ralatAudio').hidden = true; }, function (e) { if (e.name !== 'AbortError') ralat(); });
    else audio.pause();
  }
  $('main').onclick = togol;
  $('trek').onchange = function () { var m = !audio.paused; audio.pause(); pasangTrek(); if (m) togol(); };
  $('laju').onchange = function () { audio.playbackRate = audio.defaultPlaybackRate = +this.value; };
  $('ulang').onchange = function () { audio.loop = this.checked; };
  $('masa').oninput = function () { if (audio.duration) audio.currentTime = audio.duration * this.value / 1000; };
  audio.addEventListener('timeupdate', function () { if (audio.duration) $('masa').value = 1000 * audio.currentTime / audio.duration; });
  audio.addEventListener('play', function () { $('main').textContent = 'Jeda'; });
  audio.addEventListener('pause', function () { $('main').textContent = 'Main'; });

  document.addEventListener('keydown', function (e) {
    if (!kini || e.metaKey || e.ctrlKey || e.altKey || /SELECT|INPUT/.test(e.target.tagName)) return;
    if (e.key === '+' || e.key === '=') { e.preventDefault(); pasangZum(zi + 1); }
    else if (e.key === '-') { e.preventDefault(); pasangZum(zi - 1); }
    else if (e.key === '0') { e.preventDefault(); pasangZum(0); }
    else if (zi && /^Arrow/.test(e.key)) { if (e.target !== pentas) pentas.focus(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); lompat(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); lompat(-1); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); togol(); }
    else if (e.key === 'Escape' && !penuhKini()) location.hash = tahun;
  });
  $('q').oninput = lukis; $('sp').onchange = lukis; $('adaAudio').onchange = lukis;
  $('kosong').onclick = function () { $('q').value = ''; $('sp').value = ''; $('adaAudio').checked = false; unitPilih = ''; lukis(); };

  function laluan() {
    var m = location.hash.replace('#', '').split('/'), t = tahunAda.indexOf(m[0]) >= 0 ? m[0] : tahunAda[0];
    if (t !== tahun) setTahun(t);
    var p = m[1] && cariHal(+m[1]);
    if (p) buka(p); else if (kini) tutup();
  }
  window.addEventListener('hashchange', laluan);
  laluan();
})();
