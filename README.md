# Las & Fabrikasi Logam — Web Pembelajaran Interaktif

Media pembelajaran mata kuliah **Las dan Fabrikasi Logam (KP 102)**, Program Studi Teknologi Rekayasa Konstruksi
Perkapalan, Politeknik Negeri Batam. Isinya mengikuti RPS mata kuliah.

Modul yang sudah tersedia: **SMAW** (minggu 4–6, CPMK 3 & 4).

- Animasi 3D pengelasan (busur, percikan, manik membara, terak dibersihkan)
- Model 3D buatan Blender: rangkaian mesin las SMAW, stang las dengan animasi bongkar, elektroda cutaway,
  5 jenis sambungan, dan potongan makro las
- Posisi las 1G–4G / 1F–4F beserta padanan ISO 6947
- Diagram proses busur yang bisa diklik dan animasi aliran arus DCEP/DCEN/AC
- Dekoder kode elektroda AWS A5.1 ↔ ISO 2560
- Simulator manik las (arus, panjang busur, kecepatan, sudut) dengan diagnosis cacat menurut ISO 6520-1
- Checklist praktik, rubrik Tes Kompetensi 2, dan kuis 12 soal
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

## Struktur

```
src/data/        materi: standar, glosarium, elektroda, kuis, daftar modul
src/modules/     modul pembelajaran (smaw/)
src/three/       komponen 3D (React Three Fiber)
src/components/  UI umum (kuis, checklist, kartu standar, glosarium)
blender/         skrip pembuat model 3D
```

Ringkasan standar disajikan untuk pengenalan, bukan pengganti dokumen standar resmi, WPS, atau datasheet pabrik.
