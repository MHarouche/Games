$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Push-Location -LiteralPath $PSScriptRoot
$originalTemp = $env:TEMP
$originalTmp = $env:TMP
try {
    $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
    $version = '1.0.4443.33'
    $name = "microsoft.web.webview2.$version.nupkg"
    $expectedHash = 'A570CB0767DB31C525040C4F889AA32CEDBD71FF92D5FC2E0E98B85F9530D44B'
    $dist = Join-Path $PSScriptRoot 'release'
    $packages = Join-Path $PSScriptRoot 'packages'
    New-Item -ItemType Directory -Path $dist,$packages -Force | Out-Null
    $env:TEMP = $packages
    $env:TMP = $packages
    $package = Join-Path $packages $name
    if (-not (Test-Path -LiteralPath $package)) {
        $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/$name"
        & curl.exe --fail --silent --show-error --location $url --output $package
        if ($LASTEXITCODE -ne 0) { throw 'Failed to download the WebView2 SDK from NuGet.' }
    }
    if ((Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash -ne $expectedHash) {
        throw 'Invalid WebView2 SDK package checksum.'
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $files = @{
        'lib/net462/Microsoft.Web.WebView2.Core.dll' = 'Microsoft.Web.WebView2.Core.dll'
        'lib/net462/Microsoft.Web.WebView2.WinForms.dll' = 'Microsoft.Web.WebView2.WinForms.dll'
        'runtimes/win-x64/native/WebView2Loader.dll' = 'WebView2Loader.dll'
        'LICENSE.txt' = 'WebView2-LICENSE.txt'
        'NOTICE.txt' = 'WebView2-NOTICE.txt'
    }
    $archive = [System.IO.Compression.ZipFile]::OpenRead($package)
    try {
        foreach ($path in $files.Keys) {
            $destination = Join-Path $dist $files[$path]
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($archive.GetEntry($path), $destination, $true)
        }
    } finally { $archive.Dispose() }

    if (!(Test-Path -LiteralPath '.\ElfenOffice.ico')) {
        throw 'Missing ElfenOffice.ico'
    }
    $compilerOptions = @(
        '/nologo','/platform:x64','/target:winexe','/optimize+','/codepage:65001',
        '/out:release\ElfenOffice.exe','/win32manifest:ElfenOffice.manifest',
        '/win32icon:ElfenOffice.ico','/resource:ElfenOffice.ico,ElfenOffice.ico',
        '/reference:System.Drawing.dll','/reference:System.Windows.Forms.dll',
        '/reference:release\Microsoft.Web.WebView2.Core.dll',
        '/reference:release\Microsoft.Web.WebView2.WinForms.dll','ElfenOffice.cs'
    )
    & $csc @compilerOptions
    if ($LASTEXITCODE -ne 0) { throw 'Game compilation failed.' }
    if (Test-Path -LiteralPath '..\ElfenOffice.html') {
        Copy-Item -LiteralPath '..\ElfenOffice.html' -Destination $dist -Force
    }
    Write-Output "Built $dist\ElfenOffice.exe"
} finally {
    $env:TEMP = $originalTemp
    $env:TMP = $originalTmp
    Pop-Location
}
