# Composes the Chrome Web Store screenshots (1280x800, 24-bit PNG, no alpha —
# the store rejects anything else) from raw Twitch captures. Each entry crops
# the region worth showing, scales it onto a dark canvas matching the item
# card's palette, and captions it. Re-run after retaking a capture.
Add-Type -AssemblyName System.Drawing

$W = 1280; $H = 800
$src = "$env:USERPROFILE\Pictures\Screenshots"
$out = "$PSScriptRoot\chrome\screenshots"
New-Item -ItemType Directory -Force -Path $out | Out-Null

# crop = x,y,width,height in the source capture
$shots = @(
  @{ file = 'Screenshot 2026-08-18 065426.png'; name = '1-hover-card.png'
     crop = 500,408,576,322
     head = 'Hover any item link'
     sub  = 'The full stats card: tier, quality, implicits, and every mod with its roll percentage and T1-T8 tier badge. The item travels inside the link, so the card opens instantly with no login and no page load.' }
  @{ file = 'Screenshot 2026-08-18 065458.png'; name = '2-before.png'
     crop = 730,150,342,420
     head = 'Before: a wall of URL'
     sub  = 'This is a shared item without the extension. The link works, but it is three hundred characters of noise in the middle of chat.' }
  @{ file = 'Screenshot 2026-08-18 065426.png'; name = '3-after.png'
     crop = 738,392,334,112
     head = 'After: just the item name'
     sub  = 'Sacred, unique and krangled items each render in their own colour, Path of Exile style. Clicking still opens the game site as usual.' }
)

foreach ($s in $shots) {
  $img = [System.Drawing.Image]::FromFile((Join-Path $src $s.file))
  $c = $s.crop
  $rect = New-Object System.Drawing.Rectangle($c[0], $c[1], $c[2], $c[3])

  # 24bpp canvas: PNG saved from this has no alpha channel.
  $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.PixelOffsetMode = 'HighQuality'
  $g.SmoothingMode = 'AntiAlias'
  $g.TextRenderingHint = 'ClearTypeGridFit'
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#120F1E'))

  # Capture on the right, scaled to fit the panel, keeping aspect.
  $panelW = 660; $panelH = 680; $panelX = 570; $panelY = 60
  $scale = [Math]::Min($panelW / $c[2], $panelH / $c[3])
  $dw = [int]($c[2] * $scale); $dh = [int]($c[3] * $scale)
  $dx = $panelX + [int](($panelW - $dw) / 2); $dy = $panelY + [int](($panelH - $dh) / 2)
  $shadow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(90, 0, 0, 0))
  $g.FillRectangle($shadow, $dx + 8, $dy + 10, $dw, $dh)
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle($dx, $dy, $dw, $dh)), $rect, 'Pixel')
  $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#6F5CC4'), 2)
  $g.DrawRectangle($pen, $dx, $dy, $dw, $dh)

  # Copy on the left.
  $headFont = New-Object System.Drawing.Font('Segoe UI Semibold', 30, [System.Drawing.FontStyle]::Bold)
  $subFont  = New-Object System.Drawing.Font('Segoe UI', 15)
  $tagFont  = New-Object System.Drawing.Font('Segoe UI Semibold', 13, [System.Drawing.FontStyle]::Bold)
  $headBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#EAE6F5'))
  $subBrush  = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#B0A2D9'))
  $tagBrush  = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#C9A76B'))
  $wrap = New-Object System.Drawing.StringFormat
  $textW = 430
  $headRect = New-Object System.Drawing.RectangleF(76, 0, $textW, 300)
  $headH = $g.MeasureString($s.head, $headFont, $textW).Height
  $subH  = $g.MeasureString($s.sub, $subFont, $textW).Height
  # Centre the copy block against the capture panel.
  $blockY = $panelY + ($panelH - (34 + $headH + 26 + $subH)) / 2
  $g.DrawString('PATH OF DUST ITEM LINKS', $tagFont, $tagBrush, 80, $blockY)
  $headRect.Y = $blockY + 34
  $g.DrawString($s.head, $headFont, $headBrush, $headRect, $wrap)
  $subRect = New-Object System.Drawing.RectangleF(80, ($blockY + 34 + $headH + 26), $textW, 300)
  $g.DrawString($s.sub, $subFont, $subBrush, $subRect, $wrap)

  $bmp.Save((Join-Path $out $s.name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  Write-Output "$($s.name)"
}
