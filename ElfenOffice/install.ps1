param([switch]$NoLaunch)
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'windows\release'
$uninstaller = Join-Path $PSScriptRoot 'uninstall.ps1'
. $uninstaller

foreach ($name in @('ElfenOffice.exe','ElfenOffice.html')) {
    if (!(Test-Path -LiteralPath (Join-Path $source $name) -PathType Leaf)) {
        throw "Missing $name in $source. Rebuild the game before installation."
    }
}
$previous = Get-InventoryElfenOffice
if ($previous.Count) {
    foreach ($item in Get-TreeElfenOffice $destination) {
        $name = $item.FullName.Substring($destination.Length + 1)
        if ($previous[$name] -ne (Get-HashElfenOffice $item)) {
            throw "Installation preserved because this item changed. $name"
        }
    }
}
$shell = New-Object -ComObject WScript.Shell
foreach ($shortcut in $shortcuts) {
    if ((Test-Path -LiteralPath $shortcut) -and !(Test-ShortcutElfenOffice $shortcut)) {
        throw "A different shortcut already exists at $shortcut"
    }
}
$value = Get-StartupElfenOffice
if ($null -ne $value -and $value -ne $startup) {
    throw 'ElfenOffice is already registered with a different Windows startup entry.'
}


$staging = Join-Path $programs ('.elfenoffice-' + [guid]::NewGuid().ToString('N'))
$backup = Join-Path $programs ('.elfenoffice-' + [guid]::NewGuid().ToString('N'))
Assert-FolderElfenOffice $staging
Assert-FolderElfenOffice $backup
$hashes = @{}
$items = @(Get-TreeElfenOffice $source -Source) + @(Get-Item -LiteralPath $uninstaller)
[void][IO.Directory]::CreateDirectory($staging)
try {
    foreach ($item in $items) {
        $name = if ($item.FullName -eq $uninstaller) { 'uninstall.ps1' } else { $item.FullName.Substring($source.Length + 1) }
        $target = Join-Path $staging $name
        $hashes[$name] = Get-HashElfenOffice $item
        if ($item.PSIsContainer) {
            [void][IO.Directory]::CreateDirectory($target)
        } else {
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target))
            [IO.File]::Copy($item.FullName, $target, $false)
            if ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $hashes[$name]) {
                throw "Could not verify the copy of $name."
            }
        }
    }
    $list = foreach ($name in $hashes.Keys) { @{name=$name; hash=$hashes[$name]} }
    $file = Join-Path $staging $inventory
    @{application=$brand; items=$list} | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $file -Encoding UTF8
    $hashes[$inventory] = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
    Stop-ElfenOffice (Join-Path $staging 'ElfenOffice.exe')
    if (Test-Path -LiteralPath $destination) { [IO.Directory]::Move($destination, $backup) }
    try {
        [IO.Directory]::Move($staging, $destination)
    } catch {
        if (Test-Path -LiteralPath $backup) { [IO.Directory]::Move($backup, $destination) }
        throw
    }
} finally {
    if (Test-Path -LiteralPath $staging) { Remove-FilesElfenOffice $staging $hashes }
}
if (Test-Path -LiteralPath $backup) { Remove-FilesElfenOffice $backup $previous }

foreach ($shortcut in $shortcuts) {
    $link = $shell.CreateShortcut($shortcut)
    $link.TargetPath = $executable
    $link.WorkingDirectory = $destination
    $link.IconLocation = "$executable,0"
    $link.Description = 'ElfenOffice'
    $link.Save()
}
if (!(Test-Path -LiteralPath $key)) { [void](New-Item -Path $key) }
[void](New-ItemProperty -LiteralPath $key -Name 'ElfenOffice' -PropertyType String -Value $startup -Force)
Write-Host 'ElfenOffice installed. It will start in the tray at Windows login.'
if (!$NoLaunch) { Start-Process -FilePath $executable -WorkingDirectory $destination }
