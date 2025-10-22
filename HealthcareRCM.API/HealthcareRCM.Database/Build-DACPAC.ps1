# PowerShell script to build the DACPAC file for Healthcare RCM Database
# Usage: .\Build-DACPAC.ps1 [-Configuration Release|Debug]

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("Release", "Debug")]
    [string]$Configuration = "Release"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Building Healthcare RCM Database DACPAC" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ProjectPath = "HealthcareRCM.Database.sqlproj"
$OutputPath = "bin\$Configuration"

# Check if project file exists
if (-not (Test-Path $ProjectPath)) {
    Write-Host "ERROR: Project file not found: $ProjectPath" -ForegroundColor Red
    exit 1
}

Write-Host "Project: $ProjectPath" -ForegroundColor Green
Write-Host "Configuration: $Configuration" -ForegroundColor Green
Write-Host "Output Path: $OutputPath" -ForegroundColor Green
Write-Host ""

# Build the project
Write-Host "Building project..." -ForegroundColor Yellow
try {
    $result = msbuild $ProjectPath /p:Configuration=$Configuration /t:Build /v:minimal
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Build succeeded!" -ForegroundColor Green
        Write-Host ""
        
        $dacpacFile = Join-Path $OutputPath "HealthcareRCM.Database.dacpac"
        if (Test-Path $dacpacFile) {
            Write-Host "DACPAC created successfully:" -ForegroundColor Green
            Write-Host "  $dacpacFile" -ForegroundColor Cyan
            Write-Host ""
            
            $fileInfo = Get-Item $dacpacFile
            Write-Host "File Size: $($fileInfo.Length / 1KB) KB" -ForegroundColor Gray
            Write-Host "Last Modified: $($fileInfo.LastWriteTime)" -ForegroundColor Gray
        } else {
            Write-Host "WARNING: DACPAC file not found at expected location" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Build failed with exit code: $LASTEXITCODE" -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "ERROR: Build failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Build Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
