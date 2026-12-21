<#
.SYNOPSIS
  Generate certificates + scannable verification QR codes for all 131 quiz attendees
  and store/upsert the QR records into the Neon PostgreSQL `certificate_qrs` table.

.EXAMPLE
  # Generate all SVG certificates, PNGs (via Edge), and store QRs in Neon DB:
  .\generate-certificates.ps1 -RenderPng
#>
param(
  [string]$TemplatePath = "C:\Users\praga\Downloads\GDG_Certificate_Template.svg",
  [string]$OutputDir = (Join-Path $PSScriptRoot "certificates"),
  [string]$VerifyBaseUrl = "https://gdg-christmas.vercel.app/verify?=",
  [string]$DatabaseUrl = $env:DATABASE_URL,
  [switch]$RenderPng = $false
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) {
    throw "Provide -DatabaseUrl or set the DATABASE_URL environment variable."
}

$uriObj = [System.Uri]$DatabaseUrl
$mainDbUri = "https://$($uriObj.Host)/sql"
$mainDbHeaders = @{
    "Neon-Connection-String" = $DatabaseUrl
    "Content-Type" = "application/json"
}

function Escape-Xml([string]$s) {
    if ([string]::IsNullOrEmpty($s)) { return "" }
    return $s.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace('"', "&quot;").Replace("'", "&apos;")
}

function Get-DeterministicCredentialId([string]$memberId) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = [System.Text.Encoding]::UTF8.GetBytes("CTQ26:" + $memberId)
    $hash = $sha.ComputeHash($bytes)
    $hex = -join ($hash[0..4] | ForEach-Object { $_.ToString("X2") })
    return "CTQ26-$hex"
}

function Get-DeterministicUuid([string]$seed) {
    $md5 = [System.Security.Cryptography.MD5]::Create()
    $bytes = [System.Text.Encoding]::UTF8.GetBytes("CTQ26-UUID:" + $seed)
    $hash = $md5.ComputeHash($bytes)
    $hash[6] = ($hash[6] -band 0x0F) -bor 0x40
    $hash[8] = ($hash[8] -band 0x3F) -bor 0x80
    return ([Guid]::new($hash)).ToString()
}

# 1. Fetch existing certificate_qrs
$existingRes = Invoke-RestMethod -Uri $mainDbUri -Method Post -Headers $mainDbHeaders -Body (@{
    query = "SELECT id, participant_id, certificate_number, credential_id, verify_url, qr_svg FROM certificate_qrs;"
} | ConvertTo-Json)

$existingByMember = @{}
$maxNum = 0
foreach ($row in $existingRes.rows) {
    $existingByMember[$row.participant_id] = $row
    if ($row.certificate_number -match "CTQ2026-(\d+)") {
        $n = [int]$Matches[1]
        if ($n -gt $maxNum) { $maxNum = $n }
    }
}
Write-Output ("Existing QR records: " + $existingByMember.Count + ", max cert seq: " + $maxNum)

# 2. Fetch all quiz attendees
$attRes = Invoke-RestMethod -Uri $mainDbUri -Method Post -Headers $mainDbHeaders -Body (@{
    query = "SELECT DISTINCT ON (pa.member_id) pa.member_id, tm.full_name, tm.email, t.name AS team_name, t.team_code, pa.status FROM participant_attempts pa JOIN team_members tm ON pa.member_id = tm.id JOIN teams t ON pa.team_id = t.id ORDER BY pa.member_id, pa.started_at ASC;"
} | ConvertTo-Json)

$attendees = $attRes.rows | Sort-Object full_name
Write-Output ("Total quiz attendees: " + $attendees.Count)

$upsertSql = @"
INSERT INTO certificate_qrs (id, participant_id, participant_name, participant_email, team_name, team_code, certificate_number, credential_id, verify_url, qr_svg, updated_at)
VALUES (`$1::uuid, `$2, `$3, `$4, `$5, `$6, `$7, `$8, `$9, `$10, NOW())
ON CONFLICT (credential_id) DO UPDATE SET
  participant_name = EXCLUDED.participant_name,
  participant_email = EXCLUDED.participant_email,
  team_name = EXCLUDED.team_name,
  team_code = EXCLUDED.team_code,
  certificate_number = EXCLUDED.certificate_number,
  verify_url = EXCLUDED.verify_url,
  qr_svg = EXCLUDED.qr_svg,
  updated_at = NOW();
"@

if (-not (Test-Path $TemplatePath)) {
    throw "Template not found: $TemplatePath"
}
$templateSvg = [System.IO.File]::ReadAllText($TemplatePath, [System.Text.Encoding]::UTF8)

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null

$edgeExe = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$canRenderPng = $RenderPng -and (Test-Path $edgeExe)

$manifest = New-Object System.Collections.Generic.List[object]
$processed = 0

foreach ($att in $attendees) {
    $memberId = $att.member_id
    $fullName = $att.full_name.Trim()

    if ($existingByMember.ContainsKey($memberId)) {
        $ex = $existingByMember[$memberId]
        $id = $ex.id
        $certNum = $ex.certificate_number
        $credId = $ex.credential_id
        $verifyUrl = $ex.verify_url
        $qrSvg = $ex.qr_svg
    } else {
        $maxNum++
        $id = Get-DeterministicUuid $memberId
        $certNum = "CTQ2026-" + $maxNum.ToString("D6")
        $credId = Get-DeterministicCredentialId $memberId
        $verifyUrl = "$VerifyBaseUrl$credId"
        $encodedUrl = [System.Uri]::EscapeDataString($verifyUrl)
        $qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=108x108&format=svg&margin=2&color=1e1e1e&bgcolor=ffffff&data=$encodedUrl"
        $qrSvg = (Invoke-WebRequest -Uri $qrApiUrl -UseBasicParsing).Content

        $upsertBody = @{
            query = $upsertSql
            params = @(
                $id,
                $memberId,
                $fullName,
                $att.email,
                $att.team_name,
                $att.team_code,
                $certNum,
                $credId,
                $verifyUrl,
                $qrSvg
            )
        } | ConvertTo-Json -Depth 5

        Invoke-RestMethod -Uri $mainDbUri -Method Post -Headers $mainDbHeaders -Body $upsertBody | Out-Null
    }

    $vbSize = 21
    if ($qrSvg -match 'viewBox="0 0 (\d+) \d+"') {
        $vbSize = [int]$Matches[1]
    }
    $scale = [math]::Round(100.0 / $vbSize, 4)

    $qrPathD = ""
    if ($qrSvg -match '<path[^>]*\sd="([^"]+)"') {
        $qrPathD = $Matches[1]
    } else {
        throw "Could not extract QR path for $credId"
    }

    $qrGroup = @"

  <!-- Verification QR Code ($verifyUrl) -->
  <g id="qr-code" transform="translate(366 490)">
    <rect x="-8" y="-8" width="116" height="116" rx="8" fill="#ffffff" stroke="#dadce0" stroke-width="1"/>
    <g transform="scale($scale)">
      <path fill="#1e1e1e" d="$qrPathD"/>
    </g>
  </g>
"@

    $nameEsc = Escape-Xml $fullName
    $nameFontSize = 40
    if ($fullName.Length -gt 24) { $nameFontSize = 28 }
    elseif ($fullName.Length -gt 18) { $nameFontSize = 33 }

    $certSvg = $templateSvg.Replace('<text id="name" x="42" y="292" font-size="40" font-weight="700">{{RECIPIENT_NAME}}</text>', "<text id=`"name`" x=`"42`" y=`"292`" font-size=`"$nameFontSize`" font-weight=`"700`">$nameEsc</text>")
    $certSvg = $certSvg.Replace("{{EVENT_DATE}}", "December 20, 2026")
    $certSvg = $certSvg.Replace("{{EVENT_VENUE}}", "KCE Campus")
    $certSvg = $certSvg.Replace("{{CERTIFICATE_ID}}", "Credential ID: $credId")
    $certSvg = $certSvg.Replace("<metadata>", "$qrGroup`n<metadata>")

    $safeName = ($fullName -replace '[^a-zA-Z0-9_-]', '_') -replace '_+', '_'
    $safeName = $safeName.Trim('_')
    $svgFile = "${safeName}_${certNum}.svg"
    $svgPath = Join-Path $OutputDir $svgFile
    [System.IO.File]::WriteAllText($svgPath, $certSvg, [System.Text.Encoding]::UTF8)

    $pngFile = ""
    if ($canRenderPng) {
        $pngFile = "${safeName}_${certNum}.png"
        $pngPath = Join-Path $OutputDir $pngFile
        $fileUri = "file:///" + ($svgPath -replace '\\', '/')
        & $edgeExe --headless --disable-gpu --no-sandbox --screenshot="$pngPath" --window-size=930,713 "$fileUri" 2>$null
    }

    $manifest.Add([PSCustomObject]@{
        ParticipantName   = $fullName
        Email             = $att.email
        TeamName          = $att.team_name
        TeamCode          = $att.team_code
        CertificateNumber = $certNum
        CredentialId      = $credId
        VerifyUrl         = $verifyUrl
        SvgFile           = $svgFile
        PngFile           = $pngFile
    })

    $processed++
    if ($processed % 25 -eq 0) {
        Write-Output ("Processed $processed / " + $attendees.Count)
    }
}

$manifest | Export-Csv -Path (Join-Path $OutputDir "manifest.csv") -NoTypeInformation -Encoding UTF8
Write-Output ("Done! Generated $processed certificates in $OutputDir")
