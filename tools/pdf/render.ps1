# render.ps1 - turn PDF pages into PNG files, so a page with no text layer can be read by eye.
#
#   powershell -ExecutionPolicy Bypass -File tools/pdf/render.ps1 <file.pdf> <outdir> [-Pages 8,12-15] [-Width 1400]
#
# Uses the PDF renderer built into Windows (Windows.Data.Pdf). Nothing to install. It must run in
# Windows PowerShell 5.1 (powershell.exe): PowerShell 7 dropped the WinRT projection it relies on.
#
# Write the PNGs outside the repository. They are working files, and the repository is public.
# Reading a page is not measuring it: a boundary taken off a chart carries a stated tolerance
# (root CLAUDE.md section 7), and every value still cites its document and page.

param(
  [Parameter(Mandatory = $true, Position = 0)][string]$Pdf,
  [Parameter(Mandatory = $true, Position = 1)][string]$OutDir,
  [string]$Pages = '',
  [int]$Width = 1400
)
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]

$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() |
  Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$asTaskOp = $asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$asTaskAct = $asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1

function Wait-Operation($op, $type) {
  $task = $asTaskOp.MakeGenericMethod($type).Invoke($null, @($op))
  $task.Wait()
  $task.Result
}

$full = (Resolve-Path -LiteralPath $Pdf).ProviderPath
$null = New-Item -ItemType Directory -Force -Path $OutDir
$out = (Resolve-Path -LiteralPath $OutDir).ProviderPath
$base = [IO.Path]::GetFileNameWithoutExtension($full)

$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($full)) ([Windows.Storage.StorageFile])
$doc = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])

$want = @()
if ($Pages) {
  foreach ($part in $Pages -split '[,\s]+') {
    if ($part -match '^(\d+)-(\d+)$') { $want += [int]$Matches[1]..[int]$Matches[2] }
    elseif ($part -match '^\d+$') { $want += [int]$part }
    else { throw "render.ps1: cannot read the page range '$part'" }
  }
} else { $want = 1..$doc.PageCount }

foreach ($n in $want) {
  if ($n -lt 1 -or $n -gt $doc.PageCount) { throw "render.ps1: page $n is outside 1-$($doc.PageCount) in $base" }
  $page = $doc.GetPage($n - 1)
  $stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  $opt = New-Object Windows.Data.Pdf.PdfPageRenderOptions
  $opt.DestinationWidth = $Width
  $asTaskAct.Invoke($null, @($page.RenderToStreamAsync($stream, $opt))).Wait()
  $target = Join-Path $out ('{0}-p{1:d3}.png' -f $base, $n)
  $reader = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream.GetInputStreamAt(0))
  $writer = [IO.File]::Create($target)
  try { $reader.CopyTo($writer) } finally { $writer.Close(); $reader.Close(); $page.Dispose() }
  $target
}
Write-Host "$base : $(@($want).Count) of $($doc.PageCount) pages rendered"
