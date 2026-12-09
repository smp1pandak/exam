/* PansaExam - menu Jadwal Ujian (admin) + Monitoring live.
   Jadwal menyimpan semua pengaturan ujian, lalu menyalinnya ke tiap paket soal anggota (varian A/B/C)
   sehingga alur siswa, token, sesi, dan hasil tetap per paket. */
import {
  db, doc, collection, getDoc, getDocs, updateDoc, query, where, writeBatch, serverTimestamp, Timestamp, onSnapshot,
  friendlyError, SIMPAN_TIAP_DETIK
} from './fb.js?v=20261209b';
import { showToast, openModal, closeModal, toLocalInput } from './panel.js?v=20261209b';

const PL = window.PL;
const esc = PL.esc;
const $ = (id) => document.getElementById(id);
const KODE = ['A', 'B', 'C', 'D', 'E'];
const RESET_PAKET = { jadwalId: null, judulJadwal: null, kodeVarian: null, jumlahVarian: null, modeVarian: null, aktif: false, terjadwal: false, mulaiAt: null, selesaiAt: null };

function fmtRange(j) {
  const a = PL.tsMs(j.mulaiAt), b = PL.tsMs(j.selesaiAt);
  if (!(a && b)) return '';
  const f = (ms) => new Date(ms).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return '<small class="muted" style="display:block;margin-top:4px;line-height:1.35;">📅 ' + esc(f(a)) + '<br>s.d. ' + esc(f(b)) + '</small>';
}

export function createJadwal(ctx) {
  const P = ctx.P;
  let jds = [];
  let nVar = 3;
  let editing = null;
  const getJ = (id) => jds.find((j) => j.id === id);
  const pkgOf = (id) => P.getPkgs().find((p) => p.id === id);

  async function loadJadwal() {
    const snap = await getDocs(collection(db, 'jadwal'));
    jds = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    jds.sort((a, b) => (b.dibuat && b.dibuat.toMillis ? b.dibuat.toMillis() : 0) - (a.dibuat && a.dibuat.toMillis ? a.dibuat.toMillis() : 0));
    await expireOld();
    return jds;
  }

  // Hemat kuota baca siswa: jadwal yang sudah lewat > 3 jam dilepas dari daftar "terjadwal" (tanggal tetap tersimpan untuk PDF/riwayat)
  async function expireOld() {
    const lim = Date.now() - 3 * 3600 * 1000;
    const old = jds.filter((j) => j.terjadwal && PL.tsMs(j.selesaiAt) && PL.tsMs(j.selesaiAt) < lim);
    if (!old.length) return;
    try {
      const bt = writeBatch(db);
      old.forEach((j) => { bt.update(doc(db, 'jadwal', j.id), { terjadwal: false }); (j.varian || []).forEach((v) => bt.update(doc(db, 'paket', v.paketId), { terjadwal: false })); });
      await bt.commit();
      old.forEach((j) => { j.terjadwal = false; });
    } catch (e) { /* abaikan; dicoba lagi saat panel dibuka berikutnya */ }
  }

  function settingsOf(j) {
    return {
      judulJadwal: j.judul, durasi: j.durasi, kelasTarget: j.kelasTarget, agamaTarget: j.agamaTarget, kumpulSisa: j.kumpulSisa,
      maxPelanggaran: j.maxPelanggaran, wajibApp: j.wajibApp, acak: j.acak, acakPilihan: j.acakPilihan, acakPernyataan: j.acakPernyataan,
      exitPin: j.exitPin, aktif: j.aktif, terjadwal: j.terjadwal, mulaiAt: j.mulaiAt || null, selesaiAt: j.selesaiAt || null,
      modeVarian: j.mode, jumlahVarian: j.varian.length
    };
  }

  // ------------------------------------------------------------ daftar
  function statusBtn(j) {
    const st = PL.pkgStatus(j);
    const m = { manual: ['btn-success', 'Aktif'], jadwal: ['btn-success', 'Aktif (jadwal)'], menunggu: ['btn-warning', 'Terjadwal'], lewat: ['btn-secondary', 'Jadwal selesai'], nonaktif: ['btn-secondary', 'Nonaktif'] }[st];
    return '<button class="btn btn-sm ' + m[0] + '" onclick="toggleJadwalActive(\'' + j.id + '\')">' + m[1] + '</button>' + fmtRange(j);
  }
  function varianTxt(j) {
    return (j.varian || []).map((v) => {
      const p = pkgOf(v.paketId);
      return '<div><span class="badge badge-blue">' + esc(v.kode) + '</span> ' + (p ? esc(p.judul) + ' <small class="muted">(' + (p.jumlahSoal || 0) + ' soal)</small>' : '<span class="badge badge-red">paket hilang</span>') + '</div>';
    }).join('') + ((j.varian || []).length > 1 ? '<small class="muted">Dibagi: ' + (j.mode === 'urut' ? 'urut nomor absen' : 'acak') + '</small>' : '');
  }
  function renderJadwal() {
    const tb = $('jdTableBody');
    if (!tb) return;
    if (!jds.length) { tb.innerHTML = '<tr><td colspan="7" class="muted" style="text-align:center;padding:24px;">Belum ada jadwal ujian. Klik "Buat Jadwal Ujian".</td></tr>'; return; }
    tb.innerHTML = jds.map((j) => '<tr>' +
      '<td><strong>' + esc(j.judul) + '</strong><br><small class="muted">' + esc(j.mapel) + '</small><br><small class="badge badge-blue">' + esc(PL.formatKelasTarget(j.kelasTarget)) + '</small>' + (j.agamaTarget ? ' <small class="badge badge-amber">Agama ' + esc(j.agamaTarget) + '</small>' : '') + '</td>' +
      '<td>' + varianTxt(j) + '</td>' +
      '<td>' + j.durasi + ' mnt</td>' +
      '<td>' + (j.token ? '<span class="code-pill">' + esc(j.token) + '</span>' : '<span class="badge badge-red">belum ada</span>') + ' <button class="btn btn-outline btn-sm" title="Rilis Token Baru" onclick="releaseJadwalToken(\'' + j.id + '\')">🔄 Rilis</button></td>' +
      '<td><span class="code-pill" style="background:#fef3c7;border-color:#fcd34d;">' + esc(j.exitPin) + '</span> <button class="btn btn-outline btn-sm" title="Ubah PIN Keluar" onclick="quickEditJadwalPin(\'' + j.id + '\')">🔑</button></td>' +
      '<td>' + statusBtn(j) + '</td>' +
      '<td><div class="btn-group"><button class="btn btn-primary btn-sm" onclick="monitorOpen(\'' + j.id + '\')">📡 Monitor</button>' +
      '<button class="btn btn-secondary btn-sm" onclick="openJadwalModal(\'' + j.id + '\')">Edit</button>' +
      '<button class="btn btn-danger btn-sm" onclick="deleteJadwal(\'' + j.id + '\')">Hapus</button></div></td></tr>').join('');
  }
  async function refreshJadwal() {
    const tb = $('jdTableBody');
    if (tb) tb.innerHTML = '<tr><td colspan="7"><div class="loading-row"><span class="spinner"></span> Memuat jadwal...</div></td></tr>';
    try { await Promise.all([loadJadwal(), P.loadPackages()]); }
    catch (e) { if (tb) tb.innerHTML = '<tr><td colspan="7"><div class="err-msg">' + esc(friendlyError(e)) + '</div></td></tr>'; return; }
    renderJadwal();
  }

  // ------------------------------------------------------------ form
  function readVarianValues() {
    const out = [];
    for (let i = 0; i < nVar; i++) { const el = $('jdV' + i); out.push(el ? el.value : ''); }
    return out;
  }
  function renderVarianRows(values, jid) {
    const avail = P.getPkgs().filter((p) => !p.jadwalId || p.jadwalId === jid);
    let h = '';
    for (let i = 0; i < nVar; i++) {
      h += '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;"><b style="min-width:62px;">Paket ' + KODE[i] + '</b><select id="jdV' + i + '" class="form-control"><option value="">- tidak dipakai -</option>' +
        avail.map((p) => '<option value="' + p.id + '"' + (values[i] === p.id ? ' selected' : '') + '>' + esc(p.judul) + ' (' + esc(p.mapel) + ', ' + (p.jumlahSoal || 0) + ' soal)</option>').join('') + '</select></div>';
    }
    $('jdVarianRows').innerHTML = h;
    $('jdAddVarian').classList.toggle('hidden', nVar >= 5);
  }
  function jadwalAddVarian() { if (nVar >= 5) return; const v = readVarianValues(); nVar++; v.push(''); renderVarianRows(v, editing); }

  function openJadwalModal(id) {
    editing = id || null;
    const j = id ? getJ(id) : null;
    if (id && !j) return;
    $('jdModalTitle').textContent = j ? 'Edit Jadwal Ujian' : 'Buat Jadwal Ujian';
    $('jdId').value = id || '';
    $('jdJudul').value = j ? j.judul : '';
    $('jdMapel').value = j ? j.mapel : '';
    $('jdDurasi').value = j ? j.durasi : 60;
    $('jdMode').value = j ? (j.mode || 'acak') : 'acak';
    $('jdToken').value = j ? (j.token || PL.genToken()) : PL.genToken();
    $('jdPin').value = j ? j.exitPin : PL.genPin();
    $('jdKelas').value = j ? (j.kelasTarget || []).join(', ') : '';
    $('jdAgama').value = j ? (j.agamaTarget || '') : '';
    $('jdKumpul').value = j ? (j.kumpulSisa || 0) : 0;
    $('jdMaxPel').value = j ? (j.maxPelanggaran == null ? 3 : j.maxPelanggaran) : 3;
    $('jdWajibApp').checked = j ? !!j.wajibApp : false;
    $('jdAcak').checked = j ? j.acak !== false : true;
    $('jdAcakOpsi').checked = j ? !!j.acakPilihan : true;
    $('jdAcakPern').checked = j ? !!j.acakPernyataan : true;
    $('jdMulai').value = j ? toLocalInput(PL.tsMs(j.mulaiAt)) : '';
    $('jdSelesai').value = j ? toLocalInput(PL.tsMs(j.selesaiAt)) : '';
    $('jdActive').checked = j ? !!j.aktif : false;
    const cur = j ? (j.varian || []).map((v) => v.paketId) : [];
    nVar = Math.max(3, cur.length);
    const vals = []; for (let i = 0; i < nVar; i++) vals.push(cur[i] || '');
    renderVarianRows(vals, id || null);
    openModal('jadwalModal');
  }

  async function saveJadwal(e) {
    e.preventDefault();
    const id = $('jdId').value;
    const old = id ? getJ(id) : null;
    const picked = readVarianValues().filter(Boolean);
    if (!picked.length) { alert('Pilih minimal satu paket soal.'); return; }
    if (new Set(picked).size !== picked.length) { alert('Satu paket soal tidak boleh dipilih dua kali.'); return; }
    for (const pid of picked) {
      const p = pkgOf(pid);
      if (!p) { alert('Paket soal tidak ditemukan. Muat ulang halaman.'); return; }
      if (p.jadwalId && p.jadwalId !== id) { alert('Paket "' + p.judul + '" sudah dipakai di jadwal "' + (p.judulJadwal || '') + '".'); return; }
    }
    const a = $('jdMulai').value, b = $('jdSelesai').value;
    if ((a && !b) || (!a && b)) { alert('Isi tanggal & jam MULAI dan SELESAI aktif sekaligus, atau kosongkan keduanya.'); return; }
    let mulaiAt = null, selesaiAt = null, terjadwal = false;
    if (a && b) {
      const ma = new Date(a).getTime(), mb = new Date(b).getTime();
      if (!(mb > ma)) { alert('Waktu selesai aktif harus setelah waktu mulai.'); return; }
      mulaiAt = Timestamp.fromMillis(ma); selesaiAt = Timestamp.fromMillis(mb); terjadwal = true;
    }
    const durasi = parseInt($('jdDurasi').value, 10) || 60;
    const token = $('jdToken').value.trim().toUpperCase();
    if (!token) { alert('Token tidak boleh kosong.'); return; }
    const data = {
      judul: $('jdJudul').value.trim(), mapel: $('jdMapel').value.trim(), durasi: durasi,
      mode: $('jdMode').value, token: token, exitPin: $('jdPin').value.trim(),
      kelasTarget: PL.parseKelasTarget($('jdKelas').value), agamaTarget: PL.normAgama($('jdAgama').value),
      kumpulSisa: Math.max(0, Math.min(durasi, parseInt($('jdKumpul').value, 10) || 0)),
      maxPelanggaran: Math.max(0, parseInt($('jdMaxPel').value, 10) || 0),
      wajibApp: $('jdWajibApp').checked, acak: $('jdAcak').checked, acakPilihan: $('jdAcakOpsi').checked, acakPernyataan: $('jdAcakPern').checked,
      aktif: $('jdActive').checked, terjadwal: terjadwal, mulaiAt: mulaiAt, selesaiAt: selesaiAt,
      varian: picked.map((pid, i) => ({ kode: KODE[i], paketId: pid }))
    };
    if (data.aktif && picked.some((pid) => !((pkgOf(pid) || {}).jumlahSoal > 0)) && !confirm('Ada paket yang belum punya soal. Tetap diaktifkan?')) return;
    const btn = e.submitter || $('jadwalForm').querySelector('button[type=submit]');
    if (btn) btn.disabled = true;
    try {
      const jid = id || PL.uid('jdw');
      const jref = doc(db, 'jadwal', jid);
      const bt = writeBatch(db);
      if (id) bt.update(jref, data); else bt.set(jref, Object.assign({}, data, { dibuat: serverTimestamp() }));
      const st = settingsOf(data);
      data.varian.forEach((v) => {
        bt.update(doc(db, 'paket', v.paketId), Object.assign({ jadwalId: jid, kodeVarian: v.kode }, st));
        bt.set(doc(db, 'token', v.paketId), { token: token });
      });
      if (old) (old.varian || []).filter((v) => !picked.includes(v.paketId)).forEach((v) => {
        bt.update(doc(db, 'paket', v.paketId), RESET_PAKET);
        bt.delete(doc(db, 'token', v.paketId));
      });
      await bt.commit();
      closeModal('jadwalModal');
      showToast('Jadwal ujian disimpan.');
      await refreshJadwal();
    } catch (err) {
      alert('Gagal menyimpan jadwal: ' + friendlyError(err));
    } finally { if (btn) btn.disabled = false; }
  }

  // ------------------------------------------------------------ aksi cepat
  async function patchJadwal(j, patch) {
    const bt = writeBatch(db);
    bt.update(doc(db, 'jadwal', j.id), patch);
    if (patch.token === undefined) (j.varian || []).forEach((v) => bt.update(doc(db, 'paket', v.paketId), patch));
    else (j.varian || []).forEach((v) => bt.set(doc(db, 'token', v.paketId), { token: patch.token }));
    await bt.commit();
    Object.assign(j, patch);
  }

  async function toggleJadwalActive(id) {
    const j = getJ(id);
    if (!j) return;
    const now = Date.now();
    const next = !PL.pkgActiveNow(j, now);
    const patch = { aktif: next };
    if (!next && PL.inSchedule(j, now)) {
      if (!confirm('Ujian sedang aktif karena jadwal. Nonaktifkan sekarang dan hapus jadwalnya?')) return;
      patch.mulaiAt = null; patch.selesaiAt = null; patch.terjadwal = false;
    }
    if (next && (j.varian || []).some((v) => !((pkgOf(v.paketId) || {}).jumlahSoal > 0)) && !confirm('Ada paket yang belum punya soal. Tetap diaktifkan?')) return;
    try {
      await patchJadwal(j, patch);
      await P.loadPackages();
      renderJadwal();
      showToast('Status ujian: ' + (next ? 'AKTIF (siswa bisa melihat dan memasukkan token)' : 'Nonaktif'));
    } catch (e) { alert(friendlyError(e)); }
  }

  async function releaseJadwalToken(id) {
    const j = getJ(id);
    if (!j) return;
    const t = PL.genToken();
    try { await patchJadwal(j, { token: t }); renderJadwal(); showToast('Token baru dirilis: ' + t); }
    catch (e) { alert(friendlyError(e)); }
  }

  async function quickEditJadwalPin(id) {
    const j = getJ(id);
    if (!j) return;
    const pin = prompt('PIN Keluar baru untuk ujian "' + j.judul + '":', j.exitPin);
    if (pin === null || !pin.trim()) return;
    try { await patchJadwal(j, { exitPin: pin.trim() }); renderJadwal(); showToast('PIN Keluar diperbarui: ' + pin.trim()); }
    catch (e) { alert(friendlyError(e)); }
  }

  async function deleteJadwal(id) {
    const j = getJ(id);
    if (!j) return;
    if (!confirm('Hapus jadwal "' + j.judul + '"? Paket soal dan hasil siswa TIDAK ikut terhapus; paket dilepas dari jadwal dan menjadi nonaktif.')) return;
    try {
      const bt = writeBatch(db);
      (j.varian || []).forEach((v) => { bt.update(doc(db, 'paket', v.paketId), RESET_PAKET); bt.delete(doc(db, 'token', v.paketId)); });
      bt.delete(doc(db, 'jadwal', id));
      await bt.commit();
      if (mon.jid === id) monitorStop(true);
      await refreshJadwal();
      showToast('Jadwal dihapus.');
    } catch (e) { alert('Gagal menghapus: ' + friendlyError(e)); }
  }

  // ------------------------------------------------------------ monitoring
  const mon = { jid: null, ids: [], codeOf: {}, totalOf: {}, roster: [], rosterOk: false, hasil: new Map(), unsub: null, live: true, reads: 0, timer: null, err: '' };
  const LIM_MS = () => (2 * SIMPAN_TIAP_DETIK + 60) * 1000;

  function statusOf(h, now) {
    if (!h) return 'belum';
    if (h.selesai) return 'selesai';
    const last = PL.tsMs(h.diperbarui) || now;
    return now - last > LIM_MS() ? 'putus' : 'kerja';
  }

  async function monitorPopulate() {
    stopListen();
    if (!jds.length) await refreshJadwal(); else await P.loadPackages();
    const sel = $('monJadwal');
    const prev = mon.jid;
    sel.innerHTML = jds.length ? jds.map((j) => '<option value="' + j.id + '">' + esc(j.judul) + '</option>').join('') : '<option value="">(Belum ada jadwal)</option>';
    if (prev && getJ(prev)) sel.value = prev;
    await monitorPick();
  }

  function monitorOpen(id) { mon.jid = id; if (window.switchView) window.switchView('monitor'); }

  async function monitorPick() {
    stopListen();
    const jid = $('monJadwal').value;
    mon.jid = jid || null; mon.hasil = new Map(); mon.reads = 0; mon.err = '';
    const j = getJ(jid);
    if (!j) { $('monBody').innerHTML = '<tr><td colspan="8" class="muted" style="text-align:center;padding:20px;">Pilih jadwal ujian.</td></tr>'; $('monChips').innerHTML = ''; $('monInfo').innerHTML = ''; return; }
    mon.ids = (j.varian || []).map((v) => v.paketId);
    mon.codeOf = {}; mon.totalOf = {};
    (j.varian || []).forEach((v) => { mon.codeOf[v.paketId] = v.kode; mon.totalOf[v.paketId] = (pkgOf(v.paketId) || {}).jumlahSoal || 0; });
    $('monBody').innerHTML = '<tr><td colspan="8"><div class="loading-row"><span class="spinner"></span> Memuat daftar peserta...</div></td></tr>';
    try {
      const all = await ctx.getSiswa();
      mon.roster = all.filter((s) => PL.kelasMatch(s.kelas, j.kelasTarget) && PL.agamaMatch(s.agama, j.agamaTarget));
      mon.rosterOk = true;
      const ks = Array.from(new Set(mon.roster.map((s) => s.kelas || '-'))).sort((a, b) => String(a).localeCompare(String(b), 'id', { numeric: true }));
      $('monKelas').innerHTML = '<option value="">Semua kelas</option>' + ks.map((k) => '<option>' + esc(k) + '</option>').join('');
    } catch (e) { $('monBody').innerHTML = '<tr><td colspan="8"><div class="err-msg">' + esc(friendlyError(e)) + '</div></td></tr>'; return; }
    syncLiveBtn();
    if (mon.live) startListen(); else await loadOnce();
    monitorRender();
    clearInterval(mon.timer); mon.timer = setInterval(monitorRender, 10000);
  }

  function hasilQuery() { return query(collection(db, 'hasil'), where('paketId', 'in', mon.ids)); }
  function putDocs(docs) { docs.forEach((d) => { const x = d.data(); mon.hasil.set(x.uid || d.id, x); }); }
  async function loadOnce() {
    try { const snap = await getDocs(hasilQuery()); mon.reads += snap.docs.length; mon.hasil = new Map(); putDocs(snap.docs); mon.err = ''; }
    catch (e) { mon.err = friendlyError(e); }
  }
  function startListen() {
    stopListen();
    if (!mon.ids.length) return;
    mon.unsub = onSnapshot(hasilQuery(), (snap) => {
      snap.docChanges().forEach((ch) => {
        mon.reads++;
        const x = ch.doc.data(), key = x.uid || ch.doc.id;
        if (ch.type === 'removed') mon.hasil.delete(key); else mon.hasil.set(key, x);
      });
      mon.err = '';
      monitorRender();
    }, (e) => { mon.err = friendlyError(e); monitorRender(); });
  }
  function stopListen() { if (mon.unsub) { try { mon.unsub(); } catch (e) { /* abaikan */ } mon.unsub = null; } }
  function monitorStop(clear) {
    autoPaused = false;
    stopListen(); clearInterval(mon.timer); mon.timer = null;
    if (clear) { mon.jid = null; mon.hasil = new Map(); }
  }
  // Live otomatis dijeda bila tab Monitoring tidak dilihat > 10 menit (hemat kuota baca)
  let hidT = null, autoPaused = false;
  document.addEventListener('visibilitychange', () => {
    if (!mon.jid) return;
    if (document.hidden) {
      clearTimeout(hidT);
      hidT = setTimeout(() => { if (mon.unsub) { stopListen(); autoPaused = true; monitorRender(); } }, 10 * 60000);
    } else {
      clearTimeout(hidT);
      const v = $('view-monitor');
      if (autoPaused && mon.live && v && !v.classList.contains('hidden')) { autoPaused = false; startListen(); monitorRender(); }
    }
  });
  function syncLiveBtn() {
    const b = $('monLiveBtn'); if (!b) return;
    b.textContent = mon.live ? '● Live (aktif)' : '○ Manual (jeda)';
    b.className = 'btn btn-sm ' + (mon.live ? 'btn-success' : 'btn-secondary');
  }
  async function monitorToggleLive() {
    mon.live = !mon.live; syncLiveBtn();
    if (mon.live) startListen(); else stopListen();
    monitorRender();
  }
  async function monitorRefresh() {
    ctx.reloadSiswa && await ctx.reloadSiswa();
    await monitorPick();
  }

  function ago(ms, now) {
    if (!ms) return '-';
    const s = Math.max(0, Math.round((now - ms) / 1000));
    if (s < 60) return s + ' dtk lalu';
    if (s < 3600) return Math.round(s / 60) + ' mnt lalu';
    return new Date(ms).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function buildRows(now) {
    const rows = []; const seen = new Set();
    mon.roster.forEach((s) => {
      const h = mon.hasil.get(s.uid); seen.add(s.uid);
      rows.push({ uid: s.uid, nama: s.nama, kelas: s.kelas || '-', absen: s.absen || 0, h });
    });
    mon.hasil.forEach((h, uid) => { if (!seen.has(uid)) rows.push({ uid, nama: h.nama || uid, kelas: h.kelas || '-', absen: 0, h, luar: true }); });
    rows.forEach((r) => {
      r.st = statusOf(r.h, now);
      r.kode = r.h ? (mon.codeOf[r.h.paketId] || '?') : '-';
      r.pel = r.h ? (r.h.pelanggaran || 0) : 0;
      r.ans = r.h ? Object.keys(r.h.jawaban || {}).length : 0;
      r.tot = r.h ? (mon.totalOf[r.h.paketId] || 0) : 0;
      r.last = r.h ? PL.tsMs(r.h.diperbarui) : 0;
    });
    rows.sort((a, b) => String(a.kelas).localeCompare(String(b.kelas), 'id', { numeric: true }) || ((a.absen || 999) - (b.absen || 999)) || String(a.nama).localeCompare(String(b.nama), 'id'));
    return rows;
  }

  function monitorRender() {
    if (!mon.jid || !$('monBody') || !mon.rosterOk) return;
    const now = Date.now();
    const rows = buildRows(now);
    const cnt = { belum: 0, kerja: 0, putus: 0, selesai: 0, pel: 0 };
    rows.forEach((r) => { cnt[r.st]++; if (r.pel > 0) cnt.pel++; });
    const chip = (key, label, val, color) => '<div class="stat-card" style="cursor:pointer;border-left:4px solid ' + color + ';" onclick="document.getElementById(\'monStatus\').value=\'' + key + '\';monitorRender()"><div class="label">' + label + '</div><div class="value">' + val + '</div></div>';
    $('monChips').innerHTML = chip('', 'Total peserta', rows.length, '#64748b') + chip('belum', 'Belum mulai', cnt.belum, '#94a3b8') + chip('kerja', 'Mengerjakan', cnt.kerja, '#16a34a') +
      chip('putus', 'Terputus', cnt.putus, '#d97706') + chip('selesai', 'Selesai', cnt.selesai, '#2563eb') + chip('pel', 'Ada pelanggaran', cnt.pel, '#dc2626');
    const fs = $('monStatus').value, fk = $('monKelas').value, q = $('monSearch').value.trim().toLowerCase();
    const list = rows.filter((r) => (!fs || (fs === 'pel' ? r.pel > 0 : r.st === fs)) && (!fk || r.kelas === fk) && (!q || String(r.nama).toLowerCase().includes(q)));
    const stLabel = { belum: '<span class="badge" style="background:#e2e8f0;color:#475569;">Belum mulai</span>', kerja: '<span class="badge badge-green">Mengerjakan</span>', putus: '<span class="badge badge-amber">Terputus</span>', selesai: '<span class="badge badge-blue">Selesai</span>' };
    $('monBody').innerHTML = list.length ? list.map((r, i) => '<tr' + (r.pel > 0 ? ' style="background:#fef2f2;"' : '') + '>' +
      '<td>' + (i + 1) + '</td><td><strong>' + esc(r.nama) + '</strong>' + (r.luar ? ' <small class="muted">(di luar daftar)</small>' : '') + '</td><td>' + esc(r.kelas) + (r.absen ? ' <small class="muted">/ ' + r.absen + '</small>' : '') + '</td>' +
      '<td>' + (r.kode !== '-' ? '<span class="badge badge-blue">' + esc(r.kode) + '</span>' : '-') + '</td>' +
      '<td>' + stLabel[r.st] + '</td>' +
      '<td>' + (r.h ? r.ans + (r.tot ? ' / ' + r.tot : '') : '-') + '</td>' +
      '<td>' + (r.pel > 0 ? '<span class="badge badge-red">' + r.pel + 'x</span> <small>' + esc((r.h && r.h.pelCatatan) || '') + '</small>' : '<span class="muted">-</span>') + '</td>' +
      '<td>' + (r.st === 'selesai' ? esc(ago(PL.tsMs(r.h.selesaiPada) || r.last, now)) : esc(ago(r.last, now))) + '</td></tr>').join('')
      : '<tr><td colspan="8" class="muted" style="text-align:center;padding:20px;">Tidak ada peserta yang cocok dengan filter.</td></tr>';
    const est = mon.reads + mon.roster.length;
    $('monInfo').innerHTML = (mon.err ? '<div class="err-msg">' + esc(mon.err) + '</div>' : '') +
      '<small class="muted">Peserta dalam jadwal ini: ' + mon.roster.length + '. Terputus = tidak ada kabar dari perangkat lebih dari ' + Math.round(LIM_MS() / 60000) + ' menit. ' +
      (autoPaused ? '<b>Live dijeda otomatis karena tab tidak dilihat; kembali ke tab ini untuk melanjutkan.</b> ' : '') +
      (mon.live ? 'Mode Live memakai kuota baca Firebase tiap ada perubahan data (' : 'Mode Manual (') + 'perkiraan ' + est + ' bacaan sejak monitor dibuka; batas harian gratis 50.000). Tutup halaman ini bila tidak dipantau.</small>';
  }

  const api = {
    openJadwalModal, saveJadwal, jadwalAddVarian, toggleJadwalActive, releaseJadwalToken, quickEditJadwalPin, deleteJadwal,
    monitorOpen, monitorPick, monitorToggleLive, monitorRefresh, monitorRender
  };
  return { api, loadJadwal, refreshJadwal, renderJadwal, monitorPopulate, monitorStop, getJadwal: () => jds };
}
