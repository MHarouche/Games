# The installer also imports these helpers to verify any previous release.
$ErrorActionPreference = 'Stop'
$programs = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Programs'
$destination = Join-Path $programs 'ElfenOffice'
$executable = Join-Path $destination 'ElfenOffice.exe'
$inventory = '.elfenoffice-installation.json'
$brand = 'ElfenOffice.Windows.1'
$key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$startup = '"' + $executable + '" --hidden'
$shortcuts = @(
    Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'ElfenOffice.lnk'
    Join-Path ([Environment]::GetFolderPath('Programs')) 'ElfenOffice.lnk'
)

function Assert-FolderElfenOffice([string]$folder) {
    $absolute = [IO.Path]::GetFullPath($folder)
    if ([IO.Path]::GetDirectoryName($absolute) -ne $programs -or
        [IO.Path]::GetFileName($absolute) -notmatch '^(ElfenOffice|\.elfenoffice-[a-f0-9]{32})$') {
        throw "Unexpected installation folder. $folder"
    }
    foreach ($path in @($programs, $absolute)) {
        if (Test-Path -LiteralPath $path) {
            $item = Get-Item -LiteralPath $path -Force
            if (!$item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
                throw "Expected a regular local directory. $path"
            }
        }
    }
}


function Get-TreeElfenOffice([string]$folder, [switch]$Source) {
    foreach ($item in Get-ChildItem -LiteralPath $folder -Force) {
        if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -and (!$Source -or $item.LinkType)) {
            throw "Links are unsupported in this folder. $($item.FullName)"
        }
        if ($item.PSIsContainer) { Get-TreeElfenOffice $item.FullName -Source:$Source }
        $item
    }
}

function Get-InventoryElfenOffice {
    Assert-FolderElfenOffice $destination
    $hashes = @{}
    if (!(Test-Path -LiteralPath $destination)) { return $hashes }
    $items = @(Get-TreeElfenOffice $destination)
    if (!$items.Count) { return $hashes }
    $file = Join-Path $destination $inventory
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) {
        throw "Folder already exists. All files were preserved. $destination"
    }
    $data = Get-Content -LiteralPath $file -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($data.application -ne $brand) { throw 'Unrecognized ElfenOffice installation.' }
    foreach ($record in $data.items) { $hashes[$record.name] = $record.hash }
    if ($hashes['ElfenOffice.exe'] -notmatch '^[a-f0-9]{64}$') { throw 'Incomplete ElfenOffice inventory.' }
    $hashes[$inventory] = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
    return $hashes
}

function Get-HashElfenOffice($item) {
    if ($item.PSIsContainer) { return 'folder' }
    return (Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256).Hash
}

function Remove-FilesElfenOffice([string]$folder, [hashtable]$hashes) {
    Assert-FolderElfenOffice $folder

    $control = $null
    foreach ($item in @(Get-TreeElfenOffice $folder)) {
        $name = $item.FullName.Substring($folder.Length + 1)
        if (!$hashes.ContainsKey($name) -or $hashes[$name] -ne (Get-HashElfenOffice $item)) {
            Write-Warning "Preserved a new or changed file. $($item.FullName)"
            continue
        }
        if ($name -eq $inventory) {
            $control = $item.FullName
        } elseif ($item.PSIsContainer) {
            if (!(Get-ChildItem -LiteralPath $item.FullName -Force)) { [IO.Directory]::Delete($item.FullName) }
        } else {
            Remove-Item -LiteralPath $item.FullName -Force
        }
    }

    if ($control) { Remove-Item -LiteralPath $control -Force }
    if (!(Get-ChildItem -LiteralPath $folder -Force)) { [IO.Directory]::Delete($folder) }
}

function Stop-ElfenOffice([string]$app) {
    $request = Start-Process -FilePath $app -ArgumentList '--quit' -WindowStyle Hidden -PassThru -Wait
    if ($request.ExitCode -ne 0) { throw 'Quit ElfenOffice from the tray and retry.' }
    foreach ($process in Get-Process -Name ElfenOffice -ErrorAction SilentlyContinue) {
        if ($process.Path -eq $executable -and !$process.WaitForExit(10000)) {
            throw 'ElfenOffice is still running. Quit and retry.'
        }
    }
}

function Get-StartupElfenOffice {
    if (Test-Path -LiteralPath $key) {
        return (Get-Item -LiteralPath $key).GetValue('ElfenOffice', $null, 'DoNotExpandEnvironmentNames')
    }
}

function Test-ShortcutElfenOffice([string]$path) {
    $item = Get-Item -LiteralPath $path -Force
    if ($item.PSIsContainer -or $item.LinkType) { return $false }
    $link = $shell.CreateShortcut($path)
    return ($link.TargetPath -eq $executable -and !$link.Arguments)
}

if ($MyInvocation.InvocationName -eq '.') { return }

$previous = Get-InventoryElfenOffice
if (!$previous.Count) { Write-Host 'ElfenOffice is not installed.'; return }
$shell = New-Object -ComObject WScript.Shell
if ((Test-Path -LiteralPath $executable -PathType Leaf) -and
    (Get-FileHash -LiteralPath $executable -Algorithm SHA256).Hash -eq $previous['ElfenOffice.exe']) {
    Stop-ElfenOffice $executable
}
if ((Get-StartupElfenOffice) -eq $startup) {
    Remove-ItemProperty -LiteralPath $key -Name 'ElfenOffice'
}
foreach ($shortcut in $shortcuts) {
    if ((Test-Path -LiteralPath $shortcut) -and (Test-ShortcutElfenOffice $shortcut)) {
        Remove-Item -LiteralPath $shortcut -Force
    }
}
Remove-FilesElfenOffice $destination $previous
Write-Host 'ElfenOffice was removed. Your profile, progress and letters were kept.'
