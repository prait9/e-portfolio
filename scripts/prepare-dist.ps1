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

# The Roblox API returns image URLs. Resolve the cover here so visitors do not need cross-origin API access.
$robloxCard = [regex]::Match($page, '<button\b[^>]*\bdata-roblox-project(?=\s|>)[^>]*>')
$gameUrl = [Net.WebUtility]::HtmlDecode([regex]::Match($robloxCard.Value, '\bdata-live="([^"]*)"').Groups[1].Value)
$game = [regex]::Match($gameUrl, '^https://(?:www\.)?roblox\.com/(?:[a-z]{2}(?:-[a-z]{2,4})?/)?games/([1-9]\d*)(?:[/?#]|$)', 'IgnoreCase')
$cover = '<span class="project-cover" data-roblox-cover aria-hidden="true">'
$coverMarkup = $null
if ($game.Success) {
    $placeId = $game.Groups[1].Value
    $cdnPattern = '^https://[a-z0-9.-]+\.rbxcdn\.com/[a-z0-9._~%/-]+$'
    try {
        $place = Invoke-RestMethod -Uri "https://apis.roblox.com/universes/v1/places/$placeId/universe" -TimeoutSec 8
        $universeId = $place.universeId
        if ($universeId -notmatch '^[1-9]\d*$') { throw 'Roblox did not return a universe ID.' }

        $response = Invoke-RestMethod -Uri "https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=$universeId&countPerUniverse=1&defaults=false&size=768x432&format=Png&isCircular=false" -TimeoutSec 8
        $thumbnail = $response.data.thumbnails | Where-Object { $_.state -eq 'Completed' } | Select-Object -First 1
        if ($thumbnail.imageUrl -notmatch $cdnPattern) { throw 'No approved Roblox cover is available.' }
        $imageUrl = $thumbnail.imageUrl
    } catch {
        $builtPage = Join-Path $distribution 'index.html'
        if (Test-Path -LiteralPath $builtPage) {
            $previous = Get-Content -LiteralPath $builtPage -Raw -Encoding UTF8
            $imageUrl = [regex]::Match($previous, ('data-roblox-place="{0}" style="--roblox-cover-image: url\(&quot;([^"]+)&quot;\)"' -f $placeId)).Groups[1].Value
        }
        Write-Warning 'Could not refresh the Roblox cover. The last saved cover or the title artwork will be used.'
    }
    if ($imageUrl -match $cdnPattern) {
        $coverMarkup = '<span class="project-cover" data-roblox-cover data-roblox-place="{0}" style="--roblox-cover-image: url(&quot;{1}&quot;)" aria-hidden="true">' -f $placeId, $imageUrl
    }
} elseif ($gameUrl) {
    Write-Warning 'Set the Roblox project link to its public roblox.com/games/... address to refresh its cover.'
}


New-Item -ItemType Directory -Force $distribution | Out-Null
foreach ($file in $sourceFiles) {
    Copy-Item -LiteralPath (Join-Path $projectRoot $file) -Destination $distribution
}
if ($coverMarkup) {
    [IO.File]::WriteAllText((Join-Path $distribution 'index.html'), $page.Replace($cover, $coverMarkup))
}
Copy-Item -LiteralPath (Join-Path $projectRoot 'assets') -Destination $distribution -Recurse -Force
Write-Output 'Failiviited kontrollitud ja dist uuendatud.'
