<#
.SYNOPSIS
  Send TechXmas 2026 Participation Certificates via email using certificates\manifest.csv.

.EXAMPLE
  # 1) Preview without sending (Dry Run - default)
  .\send-certificate-emails.ps1

  # 2) Send a test email to yourself first
  .\send-certificate-emails.ps1 -FromEmail "yourgmail@gmail.com" -AppPassword "xxxx xxxx xxxx xxxx" -TestEmail "yourgmail@gmail.com" -DryRun:$false

  # 3) Send certificates to all attendees
  .\send-certificate-emails.ps1 -FromEmail "yourgmail@gmail.com" -AppPassword "xxxx xxxx xxxx xxxx" -DryRun:$false
#>
param(
  [string]$CertificatesDir = (Join-Path $PSScriptRoot "certificates"),
  [string]$ManifestPath = (Join-Path (Join-Path $PSScriptRoot "certificates") "manifest.csv"),
  [string]$FromEmail = $env:SMTP_USER,
  [string]$FromName = "GDGoC KCE - TechXmas 2026",
  [string]$AppPassword = $env:SMTP_PASS,
  [string]$SmtpServer = "smtp.gmail.com",
  [int]$SmtpPort = 587,
  [string]$TestEmail = "",
  [switch]$DryRun = $true,
  [int]$DelayMs = 600
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (-not (Test-Path $ManifestPath)) {
  throw "Manifest not found: $ManifestPath. Run .\generate-certificates.ps1 -RenderPng first."
}

$rows = Import-Csv -Path $ManifestPath
if (-not $rows -or $rows.Count -eq 0) {
  throw "No rows found in $ManifestPath"
}

if (-not $DryRun) {
  if ([string]::IsNullOrWhiteSpace($FromEmail) -or [string]::IsNullOrWhiteSpace($AppPassword)) {
    throw "Provide -FromEmail and -AppPassword (or set SMTP_USER and SMTP_PASS) when running with -DryRun:`$false"
  }
}

$logPath = Join-Path $PSScriptRoot ("certificate-email-log-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".csv")
$logs = New-Object System.Collections.Generic.List[object]

function New-CertificateEmailHtml {
  param(
    [string]$Name,
    [string]$TeamName,
    [string]$TeamCode,
    [string]$CertNumber,
    [string]$CredentialId,
    [string]$VerifyUrl
  )
  return @"
<!DOCTYPE html>
<html>
<body style="font-family: Arial, Helvetica, sans-serif; background:#f5f5f5; padding:24px; color:#1e1e1e;">
  <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; padding:28px; border:1px solid #e0e0e0;">
    <h2 style="margin:0 0 8px 0; color:#1e1e1e;">TechXmas <span style="color:#ea4335;">2026</span></h2>
    <p style="margin:0 0 20px 0; color:#5f6368; font-size:14px;">GDG on Campus &middot; KCE</p>
    <p>Hi <strong>$Name</strong>,</p>
    <p>Thank you for participating in <strong>TechXmas 2026</strong> (Team: <strong>$TeamName</strong> &middot; <code>$TeamCode</code>) held on December 20, 2026 at KCE Campus.</p>
    <p>Your Certificate of Participation is attached to this email.</p>
    <div style="background:#f8f9fa; border:1px solid #e0e0e0; border-radius:8px; padding:14px 16px; margin:18px 0; font-size:13px;">
      <div><strong>Certificate Number:</strong> $CertNumber</div>
      <div style="margin-top:4px;"><strong>Credential ID:</strong> $CredentialId</div>
      <div style="margin-top:4px;"><strong>Verify Online:</strong> <a href="$VerifyUrl" style="color:#4285f4;">$VerifyUrl</a></div>
    </div>
    <p style="margin-top:20px; color:#5f6368; font-size:13px;">Warm regards,<br/><strong>Organizers, GDGoC KCE</strong></p>
  </div>
</body>
</html>
"@
}

$smtp = $null
if (-not $DryRun) {
  $smtp = New-Object System.Net.Mail.SmtpClient($SmtpServer, $SmtpPort)
  $smtp.EnableSsl = $true
  $smtp.Credentials = New-Object System.Net.NetworkCredential($FromEmail, $AppPassword)
}

try {
  $targets = $rows
  if (-not [string]::IsNullOrWhiteSpace($TestEmail)) {
    $targets = @($rows[0])
  }

  foreach ($r in $targets) {
    $toAddr = if ([string]::IsNullOrWhiteSpace($TestEmail)) { $r.Email } else { $TestEmail }
    $subject = "[TechXmas 2026] Your Certificate of Participation ($($r.CredentialId))"
    $html = New-CertificateEmailHtml -Name $r.ParticipantName -TeamName $r.TeamName -TeamCode $r.TeamCode -CertNumber $r.CertificateNumber -CredentialId $r.CredentialId -VerifyUrl $r.VerifyUrl

    $attachName = if (-not [string]::IsNullOrWhiteSpace($r.PngFile)) { $r.PngFile } else { $r.SvgFile }
    $attachPath = Join-Path $CertificatesDir $attachName

    if ($DryRun) {
      Write-Output "[DRY RUN] To: $toAddr | Name: $($r.ParticipantName) | Cred: $($r.CredentialId) | Attachment: $attachName"
      $logs.Add([PSCustomObject]@{ Email = $toAddr; Name = $r.ParticipantName; CredentialId = $r.CredentialId; Status = "DRY_RUN"; Error = "" })
      continue
    }

    try {
      $msg = New-Object System.Net.Mail.MailMessage
      $msg.From = New-Object System.Net.Mail.MailAddress($FromEmail, $FromName)
      $msg.To.Add($toAddr)
      $msg.Subject = $subject
      $msg.Body = $html
      $msg.IsBodyHtml = $true
      if (Test-Path $attachPath) {
        $att = New-Object System.Net.Mail.Attachment($attachPath)
        $msg.Attachments.Add($att)
      }
      $smtp.Send($msg)
      $msg.Dispose()
      Write-Output "[SENT] $toAddr ($($r.CredentialId))"
      $logs.Add([PSCustomObject]@{ Email = $toAddr; Name = $r.ParticipantName; CredentialId = $r.CredentialId; Status = "SENT"; Error = "" })
      Start-Sleep -Milliseconds $DelayMs
    } catch {
      Write-Warning "[FAILED] $toAddr : $($_.Exception.Message)"
      $logs.Add([PSCustomObject]@{ Email = $toAddr; Name = $r.ParticipantName; CredentialId = $r.CredentialId; Status = "FAILED"; Error = $_.Exception.Message })
    }
  }
} finally {
  if ($smtp) { $smtp.Dispose() }
  $logs | Export-Csv -Path $logPath -NoTypeInformation -Encoding UTF8
  Write-Output "Log saved to $logPath"
}
