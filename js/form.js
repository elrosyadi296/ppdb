(function () {
  const k = document.body.dataset.l, S = window.SCHEMA, $ = s => document.querySelector(s), form = $('#f'), MAX = 5 * 1024 * 1024, MAXALL = 14 * 1024 * 1024;
  if (!S) return;
  const home = k + '.html';
  let tok = null; try { tok = sessionStorage.getItem('gt_' + k); } catch (_) {}
  const out = () => { try { sessionStorage.removeItem('gt_' + k); } catch (_) {} location.replace(home); };

  /* GERBANG: form hanya dibuka bila token dari halaman lembaga valid (dicek ke server) */
  if (!tok || !CFG.API) return out();
  fetch(CFG.API + '?action=check&l=' + k + '&t=' + encodeURIComponent(tok)).then(r => r.json())
    .then(j => { if (j.ok) start(); else out(); })
    .catch(() => { $('#gate').innerHTML = 'Gagal memeriksa akses. Periksa koneksi, lalu <a href="' + home + '">kembali ke halaman lembaga</a>.'; });

  function start() {
    $('#gate').remove(); $('#box').hidden = false;
    document.title = S.title; $('#ft').textContent = S.title; $('#fs').textContent = 'Tahun Ajaran ' + CFG.TA + ' · Kolom bertanda wajib harus diisi';

    function fld(x) {
      const n = x.k, o = x.o, rq = x.opt ? '' : ' required'; let c;
      if (x.t === 'c') return '<label class="rd cons"><input type="checkbox" name="' + n + '" value="SETUJU" required> ' + x.l + '</label>';
      if (x.t === 's') c = '<select name="' + n + '"' + rq + '><option value="">Pilih…</option>' + o.map(v => '<option>' + v + '</option>').join('') + '</select>';
      else if (x.t === 'r') c = '<div class="rg">' + o.map(v => '<label class="rd"><input type="radio" name="' + n + '" value="' + v + '"' + rq + '> ' + v + '</label>').join('') + '</div>';
      else if (x.t === 'x') c = '<textarea name="' + n + '" rows="3"></textarea>';
      else if (x.t === 'f') c = '<input type="file" name="' + n + '" accept=".pdf,image/*"' + rq + '>';
      else {
        const ty = {e: 'email', d: 'date', p: 'tel'}[x.t] || 'text';
        const at = x.t === 'n' ? ' inputmode="numeric" pattern="\\d' + (o ? '{' + o + '}' : '+') + '" title="Isi angka' + (o ? ' ' + o + ' digit' : '') + '"' : '';
        c = '<input type="' + ty + '" name="' + n + '"' + at + rq + '>';
      }
      return '<div class="fld"><label>' + x.l + (x.opt ? ' <em>(opsional)</em>' : '') + (x.t === 'n' && o ? ' <small>(' + o + ' digit)</small>' : '') + '</label>' + c + '</div>';
    }
    const secs = S.sections.map(s => { const fs = document.createElement('fieldset'); fs.innerHTML = '<legend>' + s.t + '</legend>' + s.f.map(fld).join(''); form.insertBefore(fs, $('#msg')); return [fs, s]; });
    function upd() {
      const d = Object.fromEntries(new FormData(form));
      secs.forEach(([el, s]) => { const v = !s.show || s.show(d); el.hidden = !v; el.querySelectorAll('input,select,textarea').forEach(i => i.disabled = !v); });
    }
    form.addEventListener('input', upd); form.addEventListener('change', upd); upd();

    const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
    /* foto dikecilkan otomatis (maks. 1600px, JPEG) agar upload cepat; PDF dikirim apa adanya */
    const shrink = f => !/^image\/(jpeg|png|webp)$/.test(f.type) ? Promise.resolve(f) : new Promise(ok => {
      const im = new Image(), u = URL.createObjectURL(f);
      im.onload = () => {
        const s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(b => { URL.revokeObjectURL(u); ok(b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', {type: 'image/jpeg'}) : f); }, 'image/jpeg', .82);
      };
      im.onerror = () => { URL.revokeObjectURL(u); ok(f); }; im.src = u;
    });
    const say = (t, e) => { const m = $('#msg'); m.textContent = t; m.className = e ? 'err' : ''; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = $('#sub'); btn.disabled = true; say('Menyiapkan berkas…');
      try {
        const data = {}, files = []; let all = 0;
        for (const [n, v0] of new FormData(form)) {
          if (v0 instanceof File) {
            if (!v0.size) continue;
            if (!/^(application\/pdf|image\/(jpeg|png|webp|heic|heif))$/.test(v0.type)) throw 'Berkas ' + v0.name + ' harus PDF atau foto (JPG/PNG).';
            const v = await shrink(v0);
            if (v.size > MAX) throw 'Ukuran berkas ' + v0.name + ' melebihi 5 MB.';
            all += v.size; if (all > MAXALL) throw 'Total ukuran berkas terlalu besar. Perkecil dulu berkasnya.';
            files.push({field: n, name: v.name, type: v.type, b64: await b64(v)});
          } else data[n] = v;
        }
        say('Mengirim data & berkas, mohon tunggu…');
        const r = await fetch(CFG.API, {method: 'POST', body: JSON.stringify({lembaga: k, token: tok, data, files})}), j = await r.json();
        if (!j.ok) throw j.auth ? {auth: j.error} : (j.error || 'Gagal menyimpan.');
        try { sessionStorage.removeItem('gt_' + k); } catch (_) {}
        $('#box').innerHTML = '<div class="box" style="text-align:center"><div class="modal__ic"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></div><h2 style="text-align:center">Pendaftaran Berhasil</h2><p>Nomor pendaftaran: <strong>' + j.id + '</strong></p><p class="muted">Simpan nomor ini. Silakan bergabung ke grup WhatsApp untuk informasi selanjutnya.</p>' + (j.wa ? '<a class="btn btn--gold" href="' + j.wa + '" target="_blank" rel="noopener">Gabung Grup WhatsApp</a>' : '') + '</div>';
        scrollTo(0, 0);
      } catch (err) {
        if (err && err.auth) { say(err.auth, 1); setTimeout(out, 2500); return; }
        say(typeof err === 'string' ? err : 'Gagal mengirim. Periksa koneksi lalu coba lagi.', 1); btn.disabled = false;
      }
    });
  }
})();
