# Alat Motion Graphic & Edit Video — Inventori

Kemas kini: 30 Nov 2026. Senarai alat yang sudah tersedia dalam setup Claude Code ini dan kegunaannya
untuk motion graphic atau edit video.

## 1. Semakan senarai "smooth motion"

| Alat | Status | Catatan |
|---|---|---|
| **GSAP** (gsap.com) | ✅ Ada | Enjin animasi utama dalam HyperFrames. `scripts/vendor-gsap.sh` menyalin GSAP ke dalam projek supaya render tidak bergantung pada CDN. |
| **Three.js** (threejs.org) | ✅ Ada | Runtime 3D dalam HyperFrames (`references/types/3d.md`, `path-tracing.md`), dan juga skill `motion-studio-3d`. |
| **LottieFiles MCP** (lottiefiles.com/mcp) | ✅ Ditambah | Dua server dalam `.mcp.json` repo ini: `lottiefiles-creator` (bina animasi Lottie) dan `lottiefiles` (urus akaun/pustaka). Perlu **log masuk akaun LottieFiles** sekali melalui `/mcp` (OAuth). Fail Lottie juga boleh dimainkan dalam HyperFrames (`references/runtimes.md`). |
| **Genjutsu** (genjutsu.athevon.dev) | ✅ Dipasang | Skill `genjutsu` (user-level, `~/.agents/skills/genjutsu`, dipautkan ke `~/.claude/skills`). Mod: `cast` (motion & micro-interaction), `paint` (sistem visual), `bunshin` (pasukan agen bina laman penuh). Percuma, MIT. |
| **animations.dev/skills** | ❌ Tak boleh | Kandungan Emil Kowalski, perlu daftar emel dan pendaftaran kini **ditutup** ("Notify me"). Tiada arahan pasang awam. |

## 2. Semua alat yang sudah ada

### Enjin video (teras)
| Alat | Di mana | Kegunaan |
|---|---|---|
| **HyperFrames** | skill `hyperframes` (dijalankan melalui `npx hyperframes`) | Video ialah fail HTML yang dirender ke MP4. Sesuai untuk motion graphic, kapsyen, title card, carta, peta, video menegak 9:16, dan explainer. |
| `hyperframes-cli` | skill | Bina projek (scaffold), lint, preview, render, semak frame, sunting timeline. |
| `hyperframes-registry` | skill | ~450 blok siap pakai: transisi, overlay, kinetic type, kapsyen, carta, peta, kesan CRT/glitch/film grain, pergerakan kamera. **Semak di sini dulu sebelum bina kesan dari kosong.** |
| `media-use` | skill | Dapatkan atau hasilkan muzik, SFX, imej, ikon, logo, voiceover, avatar, transkrip, cutout dan colour grade. |
| `reverse-any-video` | skill | Bina semula video rujukan sebagai projek HyperFrames yang boleh diedit (untuk "tiru video ni"). |
| `style-sampling` | skill | Hasilkan episod baru dalam gaya yang sudah terbukti (Collage, Finance, Science, 3D Brand, True Crime Explainer). |
| **GSAP** | dalam HyperFrames | Masa kapsyen, zoom, transisi, easing dan timeline animasi. |
| **FFmpeg / ffprobe 8.1** | dipasang di PC | Potong, gabung, encode, baca durasi, stabilize, colour grade. |
| **Node.js 24, Python 3.12** | dipasang di PC | Menjalankan HyperFrames dan skrip. |

### Motion graphic & 3D
| Alat | Di mana | Kegunaan |
|---|---|---|
| `motion-studio-2d` | skill | Motion graphic 2D. |
| `motion-studio-3d` | skill | Three.js + GPU Pathtracer, Jolt Physics, postprocessing, partikel three.quarks, Tweakpane. Untuk product shot, logo 3D, partikel dan simulasi. |
| `motion-studio-audio-export` | skill | Eksport audio untuk projek motion studio. |
| `video-motion-graphic-klien`, `video-promo-kinetik-explainer` | skill | Aliran kerja video klien dan promo kinetik. |
| **Lottie / dotLottie** | runtime HyperFrames | Mainkan animasi eksport After Effects (`.json` / `.lottie`) dalam video. |
| **Lemo-Opuscar** | `vendor/lemo-opuscar` + skill `lemo-opuscar` | 99 gaya filem siap, dibuat sepenuhnya dengan kod. Pilih gaya, beri cerita, dan agen menghasilkan filem. Gunakan effort **high**. |
| **Blender Skills** | `vendor/blender-skills` + ~94 skill `.claude/skills/*` | Pemodelan, rigging, animasi, pencahayaan, render dan gaya visual (anime, noir, PSX, low-poly, dll.). ⚠️ Blender 5.3 dah dipasang tetapi **disekat oleh Smart App Control Windows**, jadi Blender MCP belum boleh disambung (lihat bahagian 4). |
| **genjutsu** | skill user-level | Motion UI, micro-interaction, sistem visual (React/CSS/Three.js). Bagus untuk elemen animasi dalam komposisi HyperFrames. |

### Audio
| Alat | Di mana | Kegunaan |
|---|---|---|
| **earshot 1.0** | `vendor/earshot` + skill `earshot` | Bunyi efek (922 reka bentuk): UI, foley, ambience, whoosh. Panggil dengan **`python -m earshot make "..." -o fail.wav`** (fail `earshot.exe` disekat Smart App Control). Ciri "dengar" (describe/compare) perlukan extra `listen` (torch, ~2 GB), belum dipasang. |
| `real-sound` | skill `.claude/skills/real-sound` | Reka bunyi dan susun atur audio untuk filem: mix, master, audit lesen, QA. |
| **VoiceStudio** | `vendor/voicestudio` (submodule) | Klon suara, reka suara, dubbing video, transkripsi dan audiobook dalam 646 bahasa. |
| **Whisper (whisper.cpp v1.9.5)** | `%LOCALAPPDATA%\Programs\whisper\whisper-cli.exe` (dalam PATH), model `~/.cache/whisper/ggml-small.bin` | Transkripsi luar talian (termasuk BM) untuk kapsyen dan masa perkataan. Contoh: `whisper-cli -m $HOME\.cache\whisper\ggml-small.bin -l ms -f audio.wav -ojf` |

### Skill aliran kerja projek
- `video-review-kedai-makan`: suntingan review kedai makan dalam format 9:16 (stabilize, grade, kapsyen, rating bintang, CTA).
- `gaya-edit-talking-head-huzeifa`, `video-talking-head-editorial`: suntingan talking head.
- `video-berita-3-tema`, `video-edukasi-ai-pendek`, `video-pembelajaran-airingkas`, `video-tutorial-avatar-ammar`,
  `video-iklan-kuliah`, `bekam-video-iklan`, `video-cerita-komik-jualan`, `video-audio-pop-art-tiktok`, `content-video-emosi`.
- `knowledge/FA_VGC_MASTER_KNOWLEDGE.md`: rujukan induk VGC.

## 3. Panduan ringkas: alat mana untuk kerja apa

| Kerja | Guna |
|---|---|
| Kapsyen, zoom, transisi talking head | HyperFrames + GSAP (+ Whisper untuk masa perkataan) |
| Title card, lower third, kinetic type | `hyperframes-registry` dulu, kemudian ubah suai dengan GSAP |
| Logo 3D, product shot, partikel | `motion-studio-3d` (Three.js) |
| Animasi watak atau ikon dari After Effects | Lottie dalam HyperFrames |
| Filem pendek bergaya sinematik | Lemo-Opuscar |
| Tiru gaya video rujukan | `reverse-any-video` |
| SFX whoosh, klik, ambience | earshot |
| Voiceover atau dubbing | VoiceStudio / `media-use` |
| Model atau scene 3D penuh | Blender Skills (perlu Blender MCP) |

## 4. Baki / tindakan pengguna
1. **LottieFiles**: jalankan `/mcp` dalam Claude Code, luluskan server projek `lottiefiles-creator` dan `lottiefiles`, kemudian log masuk akaun LottieFiles.
2. **Blender + Blender MCP**: Blender 5.3 dipasang (`C:\Program Files\Blender Foundation\Blender 5.3`) tetapi Smart App Control menyekat DLL-nya. Pilihan: matikan Smart App Control (Windows Security → App & browser control; **tidak boleh dihidupkan semula tanpa reset Windows**), atau guna Blender pada mesin lain. Selepas Blender boleh berjalan: pasang addon `addon.py` dari github.com/ahujasid/blender-mcp, dan tambah server `blender` (`uvx --python 3.11 blender-mcp`; uv 0.13 sudah dipasang).
3. **animations.dev skills**: tunggu pendaftaran dibuka.
4. Pilihan: extra `listen` earshot (`python -m pip install --user "torch>=2.6" "transformers>=4.40" "librosa>=0.10"`).
