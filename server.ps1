param(
  [int]$Port = 8080
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$DbPath = Join-Path $Root 'db.json'

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.jpeg' = 'image/jpeg'
  '.jpg'  = 'image/jpeg'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

function Read-Db {
  if (-not (Test-Path $DbPath)) {
    return @{ meta = @{ brand = 'UK 3D Plates by Usman Khan' }; plates = @(); orders = @() }
  }
  $raw = Get-Content -Path $DbPath -Raw -Encoding UTF8
  return $raw | ConvertFrom-Json
}

function Write-Db($obj) {
  $json = $obj | ConvertTo-Json -Depth 12
  [System.IO.File]::WriteAllText($DbPath, $json, [System.Text.UTF8Encoding]::new($false))
}

function Send-Json($res, [int]$StatusCode, $Payload) {
  $res.StatusCode = $StatusCode
  $res.ContentType = 'application/json; charset=utf-8'
  $res.Headers['Cache-Control'] = 'no-store'
  $json = if ($Payload -is [string]) { $Payload } else { $Payload | ConvertTo-Json -Depth 12 }
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.OutputStream.Close()
}

function Read-Body($req) {
  $reader = New-Object System.IO.StreamReader($req.InputStream, $req.ContentEncoding)
  $text = $reader.ReadToEnd()
  $reader.Close()
  return $text
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "UK 3D Plates Server running at $prefix" -ForegroundColor Green
Write-Host "Database file: $DbPath" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop." -ForegroundColor Yellow

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $rawPath = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
      $method = $req.HttpMethod.ToUpperInvariant()

      if ($rawPath -eq '/api/health' -and $method -eq 'GET') {
        Send-Json $res 200 @{ ok = $true; db = 'db.json' }
        continue
      }

      if ($rawPath -eq '/api/db' -and $method -eq 'GET') {
        $db = Read-Db
        Send-Json $res 200 $db
        continue
      }

      if ($rawPath -eq '/api/orders' -and $method -eq 'GET') {
        $db = Read-Db
        $ordersJson = if ($db.orders) { ConvertTo-Json -InputObject @($db.orders) -Depth 12 } else { '[]' }
        Send-Json $res 200 $ordersJson
        continue
      }

      if ($rawPath -eq '/api/orders' -and $method -eq 'POST') {
        $body = Read-Body $req | ConvertFrom-Json
        $db = Read-Db
        $list = @()
        if ($db.orders) { $list = @($db.orders) }
        $newList = @($body) + $list
        $db | Add-Member -MemberType NoteProperty -Name 'orders' -Value $newList -Force
        Write-Db $db
        Send-Json $res 201 $body
        continue
      }

      if ($rawPath -like '/api/orders/*' -and $method -eq 'PATCH') {
        $id = $rawPath.Substring('/api/orders/'.Length)
        $patch = Read-Body $req | ConvertFrom-Json
        $db = Read-Db
        $updated = $null
        $list = @()
        foreach ($o in @($db.orders)) {
          if ($o.id -eq $id) {
            $o.status = $patch.status
            $updated = $o
          }
          $list += $o
        }
        $db | Add-Member -MemberType NoteProperty -Name 'orders' -Value $list -Force
        Write-Db $db
        if ($updated) { Send-Json $res 200 $updated } else { Send-Json $res 404 @{ error = 'Not found' } }
        continue
      }

      if ($rawPath -like '/api/orders/*' -and $method -eq 'DELETE') {
        $id = $rawPath.Substring('/api/orders/'.Length)
        $db = Read-Db
        $list = @($db.orders | Where-Object { $_.id -ne $id })
        $db | Add-Member -MemberType NoteProperty -Name 'orders' -Value $list -Force
        Write-Db $db
        Send-Json $res 200 @{ deleted = $id }
        continue
      }

      if ($rawPath -eq '/api/reset' -and $method -eq 'POST') {
        $payload = Read-Body $req | ConvertFrom-Json
        $db = Read-Db
        $db | Add-Member -MemberType NoteProperty -Name 'plates' -Value @($payload.plates) -Force
        $db | Add-Member -MemberType NoteProperty -Name 'orders' -Value @($payload.orders) -Force
        Write-Db $db
        Send-Json $res 200 @{ ok = $true }
        continue
      }

      # Static file serving
      $relPath = if ($rawPath -eq '/') { 'index.html' } else { $rawPath.TrimStart('/') }
      $safeRel = $relPath -replace '/', '\'
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $safeRel))

      if (-not $fullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $fullPath -PathType Leaf)) {
        $res.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        $res.OutputStream.Close()
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $res.ContentType = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { 'application/octet-stream' }
      $fileBytes = [System.IO.File]::ReadAllBytes($fullPath)
      $res.StatusCode = 200
      $res.ContentLength64 = $fileBytes.Length
      $res.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
      $res.OutputStream.Close()
    } catch {
      try {
        Send-Json $res 500 @{ error = $_.Exception.Message }
      } catch {}
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
