# Alat Motion Graphic & Edit Video — Inventori

Kemas kini: 30 Nov 2026. Senarai alat yang sudah tersedia dalam setup Claude Code ini dan kegunaannya
untuk motion graphic atau edit video.

## 1. Semakan senarai "smooth motion"

| Alat | Status | Catatan |
|---|---|---|
| **GSAP** (gsap.com) | ✅ Ada | Enjin animasi utama dalam HyperFrames. `scripts/vendor-gsap.sh` menyalin GSAP ke dalam projek supaya render tidak bergantung pada CDN. |
| **Three.js** (threejs.org) | ✅ Ada | Runtime 3D dalam HyperFrames (`references/types/3d.md`, `path-tracing.md`), dan juga skill `motion-studio-3d`. |
| **LottieFiles MCP** (lottiefiles.com/mcp) | ⚠️ Separuh | Fail Lottie / dotLottie **boleh dimainkan** dalam HyperFrames (lihat `references/runtimes.md`). Tetapi **MCP LottieFiles belum disambung**, jadi Claude belum boleh cari atau muat turun animasi dari pustaka LottieFiles. |
| **Genjutsu** (genjutsu.athevon.dev) | ❌ Tiada | Belum dipasang. |
| **animations.dev/skills** | ❌ Tiada | Belum dipasang. |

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
| **Blender Skills** | `vendor/blender-skills` + ~94 skill `.claude/skills/*` | Pemodelan, rigging, animasi, pencahayaan, render dan gaya visual (anime, noir, PSX, low-poly, dll.). ⚠️ Perlukan Blender + Blender MCP, yang **belum dipasang** di PC ini. |

### Audio
| Alat | Di mana | Kegunaan |
|---|---|---|
| **earshot** | `vendor/earshot` + skill `earshot` | Bunyi efek (922 reka bentuk): UI, foley, ambience, whoosh. Boleh juga "mendengar" dan menilai audio sesuatu video. ⚠️ CLI `earshot` belum dipasang (`pip install`) di PC ini. |
| `real-sound` | skill `.claude/skills/real-sound` | Reka bunyi dan susun atur audio untuk filem: mix, master, audit lesen, QA. |
| **VoiceStudio** | `vendor/voicestudio` (submodule) | Klon suara, reka suara, dubbing video, transkripsi dan audiobook dalam 646 bahasa. |
| **Whisper (whisper.cpp)** | `scripts/setup.sh` | Transkripsi luar talian (termasuk BM) untuk kapsyen dan masa perkataan. ⚠️ `whisper-cli` belum dipasang di PC ini. |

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

## 4. Belum ada / perlu dipasang
1. **LottieFiles MCP**: untuk cari dan ambil animasi Lottie terus dari pustaka.
2. **Genjutsu** dan **animations.dev skills**: skill motion tambahan.
3. Di PC ini: `whisper-cli`, CLI `earshot`, Blender + Blender MCP.
