# Render plat Blender untuk shot 3D (1 = bilik siang, 7 = meja peranti).
# Guna: powershell -File render_blender.ps1 [shot...]   (lalai: 1 7)
# Frem yang sudah wujud dalam plates/s<shot>/ dilangkau; padam frem yang perlu dirender semula.
param([string[]]$Shots = @("1","7"))
$D = $PSScriptRoot
$B = "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"
$env:STEP = "1"   # render setiap frem; jangan interpolasi (menyebabkan bayang berganda)
foreach ($shot in $Shots) {
  # *> simpan log penuh: kalau Blender keluar tanpa frem, log ini tunjuk sebabnya
  & $B -b --factory-startup --python "$D\scene.py" -- $shot anim 67 10 *> "$D\render_s$shot.log"
  "shot $shot exit=$LASTEXITCODE frem=" + (Get-ChildItem "$D\plates\s$shot" -ErrorAction SilentlyContinue).Count
}
