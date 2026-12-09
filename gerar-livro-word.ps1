# Gera o livro da apostila em Word (.docx), para editar o texto.
# Precisa do servidor local do site rodando em http://localhost:8123 (o mesmo do preview).
# Uso: powershell -File gerar-livro-word.ps1 [-Saida "caminho\Livro.docx"]
param([string]$Saida = 'D:\Claude\material complementar\Livro - Aprendendo a jogar Xadrez.docx')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$perfil = Join-Path $env:TEMP "livro-word-$(Get-Random)"
$dom = & $chrome --headless --disable-gpu --user-data-dir="$perfil" --virtual-time-budget=60000 --dump-dom 'http://localhost:8123/js/dev/livro-word.html' 2>$null | Out-String
Remove-Item -Recurse -Force $perfil -ErrorAction SilentlyContinue

$m = [regex]::Match($dom, '<div id="saida" hidden="">([A-Za-z0-9+/=]+)</div>')
if (-not $m.Success) { throw 'A página não terminou de montar o .docx (o servidor local está rodando?).' }
$json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($m.Groups[1].Value))
$partes = $json | ConvertFrom-Json

if (Test-Path $Saida) { Remove-Item $Saida -Force }
$zip = [IO.Compression.ZipFile]::Open($Saida, 'Create')
try {
  # [Content_Types].xml primeiro, como o Word espera
  $nomes = @('[Content_Types].xml') + ($partes.PSObject.Properties.Name | Where-Object { $_ -ne '[Content_Types].xml' })
  foreach ($nome in $nomes) {
    $p = $partes.$nome
    $bytes = if ($p.b64) { [Convert]::FromBase64String($p.b64) } else { (New-Object Text.UTF8Encoding($false)).GetBytes($p.text) }
    $e = $zip.CreateEntry($nome, 'Optimal')
    $s = $e.Open(); $s.Write($bytes, 0, $bytes.Length); $s.Close()
  }
} finally { $zip.Dispose() }
$n = ($partes.PSObject.Properties.Name | Where-Object { $_ -like 'word/media/*' }).Count
" Pronto: $Saida ($n diagramas, $([math]::Round((Get-Item $Saida).Length / 1MB, 1)) MB)"
