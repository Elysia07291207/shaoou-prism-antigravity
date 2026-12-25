$ErrorActionPreference = 'Continue'
Start-Sleep -Seconds 5
try {
    & (Join-Path $PSScriptRoot 'apply-install.ps1')
} finally {
    schtasks.exe /Delete /TN "FatuiThemeInstallOnce" /F 2>$null | Out-Null
}
