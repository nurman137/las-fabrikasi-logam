# Las & Fabrikasi Logam — Web Pembelajaran Interaktif

Media pembelajaran mata kuliah **Las dan Fabrikasi Logam (KP 102)**, Program Studi Teknologi Rekayasa Konstruksi
Perkapalan, Politeknik Negeri Batam. Isinya mengikuti RPS mata kuliah.

Semua 9 modul sesuai RPS sudah tersedia: K3 Pengelasan, Pemotongan Logam, SMAW, Welding Symbol, Sambungan SMAW,
Inspeksi Visual, FCAW, GMAW, dan GTAW.

- Animasi 3D pengelasan (busur, percikan, manik membara, terak dibersihkan)
- Model 3D buatan Blender: rangkaian mesin las SMAW, stang las dengan animasi bongkar, elektroda cutaway,
  5 jenis sambungan, dan potongan makro las
- Posisi las 1G–4G / 1F–4F beserta padanan ISO 6947
- Diagram proses busur yang bisa diklik dan animasi aliran arus DCEP/DCEN/AC
- Dekoder kode elektroda AWS A5.1 ↔ ISO 2560
- Simulator manik las (arus, panjang busur, kecepatan, sudut) dengan diagnosis cacat menurut ISO 6520-1
- Checklist praktik, rubrik Tes Kompetensi 2, dan kuis 12 soal
- Welding Symbol: anatomi simbol AWS A2.4 & ISO 2553, Symbol Builder dengan model 3D sambungan, latihan baca
  simbol acak, welding map panel geladak kapal (model Blender) dengan las W1–W6, kuis 12 soal
- Sambungan SMAW: Bevel Lab (penampang, luas alur, kebutuhan elektroda), animasi prosedur multipass butt V 9 mm &
  tee 2F 6 mm (model Blender), pola ayunan, mini-game distorsi/presetting, checklist fit-up, kuis 12 soal
- Inspeksi Visual: spesimen 3D berisi 9 cacat (mode belajar & game temukan cacat), bridge cam gauge & fillet gauge
  virtual, tabel ISO 5817 B/C/D, latihan diterima/ditolak, form laporan VT yang bisa dicetak, kuis 12 soal
- FCAW & GMAW: mesin MIG 3D dengan animasi aliran kawat & gas (mode GMAW / FCAW-G / FCAW-S), torch MIG bisa
  dibongkar, kawat solid vs berinti fluks, dekoder AWS A5.18 / A5.20 + gas ISO 14175, animasi mode transfer logam
  dengan grafik arus, simulator CV (WFS, tegangan, CTWD, sudut, gas), troubleshooting, rubrik TK4, kuis
- GTAW: animasi TIG dengan celup pengisi, torch TIG bisa dibongkar, tungsten berkode warna (AWS A5.12 / ISO 6848),
  menggerinda tungsten, animasi polaritas DCEN/DCEP/AC, simulator TIG, rubrik TK5, kuis
- K3: game Hazard Hunt di bengkel 3D, matriks risiko, hierarki pengendalian, APD dress-up, pemilih kaca filter
- Pemotongan: set oxy-fuel & torch potong 3D, simulasi jenis nyala, urutan menyalakan, simulator tepi potong,
  prinsip plasma & bongkar torch plasma, gouging, rubrik TK1
- Kartu standar yang bisa dikoleksi, glosarium ID↔EN, serta XP dan level (tersimpan di browser, tanpa login)

## Menjalankan

```bash
npm install
npm run dev        # mode pengembangan
npm run build      # hasil web statis di folder dist/
```

Isi folder `dist/` bisa diunggah ke hosting statis mana pun, termasuk ke dalam sub-folder. Situs memakai hash
routing (`#/modul/smaw`), jadi tidak perlu pengaturan server.

## Model 3D (Blender)

Semua model dibuat dengan skrip Python Blender di folder `blender/` dan diekspor ke `public/models/*.glb`:

```bash
blender -b -P blender/build_all.py          # dengan Blender 4.x/5.x
# atau: pip install bpy && python blender/build_all.py
python blender/build_all.py machine         # bangun satu model saja
```

| Skrip | Hasil |
|---|---|
| `model_machine.py` | `smaw_setup.glb` + `smaw_setup_paths.json` (rangkaian lengkap & jalur arus) |
| `model_holder.py` | `electrode_holder.glb` (dengan animasi "Bongkar") |
| `model_electrode.py` | `electrode.glb` (cutaway E7018) |
| `model_joints.py` | `joints.glb` (butt, tee, lap, corner, edge) |
| `model_anatomy.py` | `anatomy.glb` (potongan fillet & butt: logam las, HAZ, logam induk) |
| `model_weldmap.py` | `weld_map.glb` (panel geladak kapal + las W1–W6 untuk welding map) |
| `model_defects.py` | `vt_specimen.glb` (spesimen butt joint dengan 9 cacat untuk inspeksi visual) |
| `model_mig.py` | `mig_setup.glb` + `mig_paths.json`, `mig_gun.glb` (animasi bongkar), `wires.glb` |
| `model_tig.py` | `tig_torch.glb` (animasi bongkar), `tungsten.glb` |
| `model_k3.py` | `bengkel_k3.glb` (bengkel las dengan 8 bahaya) |
| `model_cutting.py` | `oxyfuel_set.glb`, `cutting_torch.glb`, `plasma_torch.glb` (animasi bongkar) |
| `model_procedure.py` | `butt_procedure.glb`, `tee_procedure.glb` + `procedure_steps.json` (animasi langkah pengelasan) |

## Struktur

```
src/data/        materi: standar, glosarium, elektroda, kuis, daftar modul
src/modules/     modul pembelajaran (smaw/)
src/three/       komponen 3D (React Three Fiber)
src/components/  UI umum (kuis, checklist, kartu standar, glosarium)
blender/         skrip pembuat model 3D
```

Ringkasan standar disajikan untuk pengenalan, bukan pengganti dokumen standar resmi, WPS, atau datasheet pabrik.
