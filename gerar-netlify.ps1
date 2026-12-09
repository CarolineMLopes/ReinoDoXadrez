# Monta a pasta que vai para a Netlify a partir do site atual (esta pasta) e gera o zip.
# Copia só o que o site publicado usa: index.html, sw.js, _headers, assets, css, js (sem js/dev) e vendor.
# O sw.js recebe a lista de arquivos desta versão, para o site ficar guardado no aparelho de quem usa.
param(
  [string]$Destino = 'D:\Claude\xadrez-netlify',
  [string]$Zip = 'D:\Claude\xadrez-netlify.zip',
  # só atualiza a pasta, sem gerar o zip (a professora faz o zip ou arrasta a pasta)
  [switch]$SemZip
)
$ErrorActionPreference = 'Stop'
$site = $PSScriptRoot

# confere que o site está inteiro antes de publicar
foreach ($item in 'index.html', 'sw.js', '_headers', 'assets', 'css', 'js', 'vendor', 'js\app.js', 'js\config.js') {
  if (-not (Test-Path (Join-Path $site $item))) { throw "Falta $item no site: nada foi publicado." }
}

New-Item -ItemType Directory -Force $Destino | Out-Null
foreach ($pasta in 'assets', 'css', 'js', 'vendor') {
  $extra = @()
  if ($pasta -eq 'js') { $extra = @('/XD', (Join-Path $site 'js\dev')) }
  robocopy (Join-Path $site $pasta) (Join-Path $Destino $pasta) /MIR /NFL /NDL /NJH /NJS /NP @extra | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Erro ao copiar $pasta (robocopy $LASTEXITCODE)." }
}
Copy-Item (Join-Path $site 'index.html'), (Join-Path $site '_headers') $Destino -Force
# o que não faz parte do site publicado sai da pasta
Get-ChildItem $Destino -Force | Where-Object { $_.Name -notin 'assets', 'css', 'js', 'vendor', 'index.html', 'sw.js', '_headers' } | Remove-Item -Recurse -Force
$global:LASTEXITCODE = 0

# confere: todo arquivo da pasta é igual ao do site
$dif = Get-ChildItem $Destino -Recurse -File | Where-Object { $_.FullName -ne (Join-Path $Destino 'sw.js') } | Where-Object {
  $orig = Join-Path $site $_.FullName.Substring($Destino.Length + 1)
  -not (Test-Path $orig) -or (Get-FileHash $orig).Hash -ne (Get-FileHash $_.FullName).Hash
}
if ($dif) { throw "A pasta ficou diferente do site: $($dif.Name -join ', ')" }

# sw.js com a lista dos arquivos e um resumo de cada um: quem já abriu o site
# só baixa de novo o que mudou nesta versão
$lista = Get-ChildItem $Destino -Recurse -File | Where-Object { $_.Name -ne '_headers' -and $_.Extension -ne '.txt' } | Sort-Object FullName | ForEach-Object {
  $p = $_.FullName.Substring($Destino.Length + 1).Replace('\', '/')
  "  '$p': '$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.Substring(0, 12).ToLower())',"
}
$sw = [IO.File]::ReadAllText((Join-Path $site 'sw.js'))
if (-not $sw.Contains('const ARQUIVOS = {};')) { throw 'O sw.js do site mudou: não achei "const ARQUIVOS = {};".' }
$sw = $sw.Replace('const ARQUIVOS = {};', "const ARQUIVOS = {`n$($lista -join "`n")`n};")
[IO.File]::WriteAllText((Join-Path $Destino 'sw.js'), $sw, (New-Object Text.UTF8Encoding $false))

$n = (Get-ChildItem $Destino -Recurse -File).Count
Write-Host ''
Write-Host " Pronto: $n arquivos, iguais ao site atual."
Write-Host " Pasta: $Destino"
if (-not $SemZip) {
  # zip com a pasta dentro, como os enviados antes
  if (Test-Path $Zip) { Remove-Item $Zip -Force }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::CreateFromDirectory($Destino, $Zip, [IO.Compression.CompressionLevel]::Optimal, $true)
  Write-Host " Zip:   $Zip ($([math]::Round((Get-Item $Zip).Length / 1MB, 2)) MB)"
}
Write-Host ' Envie o zip (ou arraste a pasta) na área Deploys do site na Netlify.'
