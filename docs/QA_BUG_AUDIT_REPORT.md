# Bab VI — Pengujian & Evaluasi SiPENA (Selaras dengan Laporan Kelompok 3)

> File Word lengkap dengan 5 tabel (termasuk Tabel 14, Tabel 15, Tabel 16) dan 13 screenshot tertanam berada di [Laporan_Pengujian_Bug_Kendala_SiPENA.docx](Laporan_Pengujian_Bug_Kendala_SiPENA.docx). Seluruh file PNG terpisah tersedia di `docs/qa-screenshots/`.

## Keselarasan ID dengan Laporan Bab 1–4.11 Kelompok 3 (SIREG 3C)
- **Kebutuhan Fungsional:** `KF-01` s/d `KF-17` + `KF-18` (usulan `CH-01` & `CH-08` anti-bentrok slot gedung & portal publik)
- **Kebutuhan Nonfungsional:** `KNF-01` s/d `KNF-12`
- **Aturan Bisnis:** `AB-01` s/d `AB-10`
- **Daftar Test Case (Subbab 4.11):** `TC-01` s/d `TC-35` + tambahan `TC-36A/B` (anti-bentrok `VenueSlotPicker`) & `TC-37` (blokir gedung Dekanat)

## Pemetaan 8 Bug Utama ke Test Case Kelompok 3
1. **BUG-01 (`TC-36B` / `KF-18`, Critical)** — Bypass anti-bentrok via dropdown Gedung/Jam di `VenueSlotPicker` (`01_bug_slot_conflict_bypass.png`).
2. **BUG-02 (`TC-30` / `KNF-02`, Critical)** — RBAC Bypass: ORMAWA bisa buka `/telaah/sub-5` & `/dekanat/pengaturan` (`02a_bug_rbac_ormawa_telaah.png`, `02b_bug_rbac_ormawa_dekanat.png`).
3. **BUG-03 (`TC-29` / `KNF-11`, Critical)** — False positive verifikasi QR `/verify/dokumen-palsu-99999` tampil `TERVERIFIKASI RESMI` (`03_bug_verify_false_positive.png`).
4. **BUG-04 (`TC-06` / `KF-02`, High)** — Wizard meloloskan judul kosong, 500 peserta pada ruang kap. 80, dan tanpa PDF (`04_bug_wizard_empty_overcapacity.png`).
5. **BUG-05 (`TC-37` / `KF-18`, High)** — Modal blokir gedung Dekanat terima jam terbalik `17.00 – 10.00 WIB` & alasan kosong (`05_bug_dekanat_block_invalid_time.png`).
6. **BUG-06 (`TC-03` & `TC-21` / `KF-01`, `KF-05`, High)** — Form LPJ/SPJ lolos tanpa PDF & belum ada sesi login/persistensi database (`06_bug_lpj_empty_submit.png`).
7. **BUG-07 (`TC-33` / `KNF-06`, `KNF-03`, Medium)** — Celah 192px sticky bar saat sidebar diciutkan, dropdown Topbar tanpa click-outside, toast menutup Topbar, backtick literal `` `/agenda` `` (`07_bug_ui_sidebar_collapsed_gap.png`).
8. **BUG-08 (`TC-34` / `KF-17`, `KF-07`, Medium)** — Kanvas spesimen TTD di `/profil` tidak tersinkron ke Pratinjau Lembar Pengesahan (`08_bug_profil_canvas_not_synced.png`).

## Bukti Skenario PASS (`docs/qa-screenshots/`)
- `09_pass_landing_events.png` — Portal Publik & Direktori Event ORMAWA
- `10_pass_conflict_dialog.png` — `TC-36A`: Dialog bentrok pada klik sel matrix
- `11_pass_reviewer_ttd_guard.png` — `TC-13` / `TC-16`: Guard wajib TTD sebelum teruskan/sahkan
- `12_pass_master_delete_guard.png` — `TC-25`: Guard tolak hapus master gedung yang masih dipakai
