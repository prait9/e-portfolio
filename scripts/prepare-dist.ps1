$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$sourceFiles = @('index.html', 'styles.css', 'theme.css', 'theme.js', 'main.js', 'contact.js')
$distribution = Join-Path $projectRoot 'dist'
$page = Get-Content (Join-Path $projectRoot 'index.html') -Raw -Encoding UTF8

foreach ($reference in [regex]::Matches($page, '(?:src|href)="([^"#]+)"')) {
    $path = $reference.Groups[1].Value.Split('?')[0]
    if ($path -match '^(?:https?:|mailto:|tel:)') { continue }
    if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $path))) {
        throw "Kohalik fail puudub: $path"
    }
}

New-Item -ItemType Directory -Force $distribution | Out-Null
foreach ($file in $sourceFiles) {
    Copy-Item -LiteralPath (Join-Path $projectRoot $file) -Destination $distribution
}
Copy-Item -LiteralPath (Join-Path $projectRoot 'assets') -Destination $distribution -Recurse -Force
Write-Output 'Failiviited kontrollitud ja dist uuendatud.'
