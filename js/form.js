(function () {
  const k = document.body.dataset.l,
    S = window.SCHEMA,
    $ = (s) => document.querySelector(s),
    form = $("#f");
  if (!S) return;
  const home = k + ".html";
  let tok = null;
  try {
    tok = sessionStorage.getItem("gt_" + k);
  } catch (_) {}
  const out = () => {
    try {
      sessionStorage.removeItem("gt_" + k);
    } catch (_) {}
    location.replace(home);
  };

  /* GERBANG: form hanya dibuka bila token dari halaman lembaga valid (dicek ke server) */
  if (!tok || !CFG.API) return out();
  fetch(CFG.API + "?action=check&l=" + k + "&t=" + encodeURIComponent(tok))
    .then((r) => r.json())
    .then((j) => {
      if (j.ok) start();
      else out();
    })
    .catch(() => {
      $("#gate").innerHTML =
        'Gagal memeriksa akses. Periksa koneksi, lalu <a href="' +
        home +
        '">kembali ke halaman lembaga</a>.';
    });

  function start() {
    $("#gate").remove();
    $("#box").hidden = false;
    document.title = S.title;
    $("#ft").textContent = S.title;
    $("#fs").textContent =
      "Tahun Ajaran " + CFG.TA + " · Kolom bertanda wajib harus diisi";

    function fld(x) {
      const n = x.k,
        o = x.o,
        rq = x.opt ? "" : " required";
      let c;
      if (x.t === "c")
        return (
          '<label class="rd cons"><input type="checkbox" name="' +
          n +
          '" value="SETUJU" required> ' +
          x.l +
          "</label>"
        );
      if (x.t === "m")
        c =
          '<div class="rg">' +
          o
            .map(
              (v) =>
                '<label class="rd"><input type="checkbox" name="' +
                n +
                '" value="' +
                v +
                '"> ' +
                v +
                "</label>",
            )
            .join("") +
          "</div>";
      else if (x.t === "s")
        c =
          '<select name="' +
          n +
          '"' +
          rq +
          '><option value="">Pilih…</option>' +
          o.map((v) => "<option>" + v + "</option>").join("") +
          "</select>";
      else if (x.t === "r")
        c =
          '<div class="rg">' +
          o
            .map(
              (v) =>
                '<label class="rd"><input type="radio" name="' +
                n +
                '" value="' +
                v +
                '"' +
                rq +
                "> " +
                v +
                "</label>",
            )
            .join("") +
          "</div>";
      else if (x.t === "x")
        c = '<textarea name="' + n + '" rows="3"></textarea>';
      else {
        const ty = { e: "email", d: "date", p: "tel" }[x.t] || "text";
        const at =
          x.t === "n"
            ? ' inputmode="numeric" pattern="\\d' +
              (o ? "{" + o + "}" : "+") +
              '" title="Isi angka' +
              (o ? " " + o + " digit" : "") +
              '"'
            : "";
        c = '<input type="' + ty + '" name="' + n + '"' + at + rq + ">";
      }
      return (
        '<div class="fld"><label>' +
        x.l +
        (x.opt ? " <em>(opsional)</em>" : "") +
        (x.t === "n" && o ? " <small>(" + o + " digit)</small>" : "") +
        "</label>" +
        c +
        "</div>"
      );
    }
    const formDataObject = () => {
      const fd = new FormData(form),
        data = {};
      for (const [k, v] of fd.entries())
        data[k] = data[k] == null ? v : data[k] + "; " + v;
      return data;
    };
    const secs = S.sections.map((s) => {
      const fs = document.createElement("fieldset");
      fs.innerHTML = "<legend>" + s.t + "</legend>" + s.f.map(fld).join("");
      form.insertBefore(fs, $("#msg"));
      return [fs, s];
    });
    function upd() {
      const d = formDataObject();
      secs.forEach(([el, s]) => {
        const v = !s.show || s.show(d);
        el.hidden = !v;
        el.querySelectorAll("input,select,textarea").forEach(
          (i) => (i.disabled = !v),
        );
      });
    }
    form.addEventListener("input", upd);
    form.addEventListener("change", upd);
    upd();

    const say = (t, e) => {
      const m = $("#msg");
      m.textContent = t;
      m.className = e ? "err" : "";
    };
    function logoPng() {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext("2d").drawImage(img, 0, 0);
            resolve(canvas.toDataURL("image/png"));
          } catch (err) {
            reject(
              new Error("Logo lembaga tidak dapat disiapkan untuk bukti PDF."),
            );
          }
        };
        img.onerror = () =>
          reject(
            new Error(
              "Logo lembaga gagal dimuat. Periksa aset logo lalu coba lagi.",
            ),
          );
        img.src =
          "assets/img/logo-" +
          {
            ra: "rat-yapika",
            mi: "mi-nu-yapika",
            mts: "mts-yapika",
            ma: "ma-yapika",
          }[k] +
          ".webp";
      });
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = $("#sub");
      btn.disabled = true;
      say("Mengirim data, mohon tunggu…");
      try {
        const data = formDataObject();
        const fields = S.sections
          .filter((s) => !s.show || s.show(data))
          .flatMap((s) => s.f)
          .filter((f) => data[f.k] != null && data[f.k] !== "")
          .map((f) => ({ label: f.l, value: data[f.k] }));
        const draftResponse = await fetch(CFG.API, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify({
            lembaga: k,
            token: tok,
            data,
            fields,
            draft: true,
          }),
        });
        let j = await draftResponse.json();
        if (!j.ok)
          throw j.auth ? { auth: j.error } : j.error || "Gagal menyimpan.";
        if (typeof QRCode === "undefined")
          throw new Error(
            "Pustaka QR code gagal dimuat. Muat ulang halaman lalu coba lagi.",
          );
        const holder = document.createElement("div");
        holder.style.display = "none";
        document.body.appendChild(holder);
        new QRCode(holder, {
          text:
            "Nomor pendaftaran : " +
            j.id +
            "\nTanggal pendaftaran : " +
            j.timestamp +
            "\nTahun ajaran : " +
            j.year,
          width: 160,
          height: 160,
          correctLevel: QRCode.CorrectLevel.M,
        });
        await new Promise((resolve) => setTimeout(resolve, 100));
        const canvas = holder.querySelector("canvas");
        const qr = canvas ? canvas.toDataURL("image/png") : "";
        holder.remove();
        if (!qr) throw new Error("QR code bukti pendaftaran gagal dibuat.");
        const r = await fetch(CFG.API, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify({
            lembaga: k,
            token: tok,
            id: j.id,
            timestamp: j.timestamp,
            year: j.year,
            data,
            fields,
            logo: await logoPng(),
            qr,
            finalize: true,
          }),
        });
        j = await r.json();
        if (!j.ok)
          throw j.auth
            ? { auth: j.error }
            : j.error || "Gagal membuat bukti PDF.";
        if (!j.pdf || !j.pdfName)
          throw new Error(
            "Pendaftaran tersimpan, tetapi bukti PDF gagal dibuat. Hubungi panitia dengan nomor pendaftaran " +
              j.id +
              ".",
          );
        try {
          sessionStorage.removeItem("gt_" + k);
        } catch (_) {}
        const bytes = Uint8Array.from(atob(j.pdf), (c) => c.charCodeAt(0));
        const pdfUrl = URL.createObjectURL(
          new Blob([bytes], { type: "application/pdf" }),
        );
        $("#box").innerHTML =
          '<div class="box" style="text-align:center"><div class="modal__ic"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></div><h2 style="text-align:center">Pendaftaran Berhasil</h2><p>Nomor pendaftaran: <strong>' +
          j.id +
          '</strong></p><p class="muted">Unduh dan simpan bukti pendaftaran Anda. Bukti ini bukan konfirmasi diterima.</p><a class="btn btn--primary" href="' +
          pdfUrl +
          '" download="' +
          j.pdfName +
          '">Unduh Bukti Pendaftaran (PDF)</a>' +
          (j.wa
            ? '<p><a class="btn btn--gold" href="' +
              j.wa +
              '" target="_blank" rel="noopener">Gabung Grup WhatsApp</a></p>'
            : "") +
          "</div>";
        scrollTo(0, 0);
      } catch (err) {
        if (err && err.auth) {
          say(err.auth, 1);
          setTimeout(out, 2500);
          return;
        }
        say(
          err instanceof Error
            ? err.message
            : typeof err === "string"
              ? err
              : "Gagal mengirim. Periksa koneksi lalu coba lagi.",
          1,
        );
        btn.disabled = false;
      }
    });
  }
})();
