# Serveur local de Riftspike : sert le site et relaie les appels aux API en ajoutant les cles.
# Les cles restent dans cles.txt : elles ne partent jamais vers le navigateur.
param([switch]$SansNavigateur)
$ErrorActionPreference = 'Stop'
$base = $PSScriptRoot
$url = 'http://localhost:47613/'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Net.Http

$types = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg' }
$cache = @{}

$h = New-Object Net.Http.HttpClientHandler
$h.AutomaticDecompression = 'GZip, Deflate'
$h.AllowAutoRedirect = $false
$client = New-Object Net.Http.HttpClient $h
$client.Timeout = [TimeSpan]::FromSeconds(45)

# Seules ces adresses peuvent etre appelees
$hotes = '^(europe|americas|asia|sea|euw1|eun1|tr1|ru|me1|na1|br1|la1|la2|kr|jp1|oc1|sg2|tw2|vn2|ph2|th2)$'
$riot = @(
  '^/riot/account/v1/accounts/by-riot-id/[^/?#]+/[^/?#]+$',
  '^/riot/account/v1/region/by-game/lol/by-puuid/[\w-]+$',
  '^/lol/league/v4/entries/by-puuid/[\w-]+$',
  '^/lol/match/v5/matches/by-puuid/[\w-]+/ids\?[\w=&]+$',
  '^/lol/match/v5/matches/[A-Z0-9]+_\d+(/timeline)?$')
$valo = @(
  '^/valorant/v2/account/[^/?#]+/[^/?#]+$',
  '^/valorant/v3/mmr/(eu|na|ap|kr|br|latam)/pc/[^/?#]+/[^/?#]+$',
  '^/valorant/v2/mmr-history/(eu|na|ap|kr|br|latam)/pc/[^/?#]+/[^/?#]+$',
  '^/valorant/v4/matches/(eu|na|ap|kr|br|latam)/pc/[^/?#]+/[^/?#]+\?mode=competitive&size=10$',
  '^/valorant/v1/stored-matches/(eu|na|ap|kr|br|latam)/[^/?#]+/[^/?#]+\?mode=competitive&size=100$')

function Read-Cle($nom) {
  $f = Join-Path $base 'cles.txt'
  if (-not (Test-Path -LiteralPath $f)) { return '' }
  foreach ($l in [IO.File]::ReadAllLines($f)) { if ($l -match "^\s*$nom\s*=\s*(\S+)\s*$") { return $Matches[1] } }
  return ''
}
function Send-Octets($c, $statut, $type, $octets) {
  $c.Response.StatusCode = $statut
  $c.Response.ContentType = $type
  $c.Response.Headers.Add('Cache-Control', 'no-store')
  $c.Response.Headers.Add('X-Content-Type-Options', 'nosniff')
  $c.Response.ContentLength64 = $octets.Length
  $c.Response.OutputStream.Write($octets, 0, $octets.Length)
}
function Send-Json($c, $statut, $texte) { Send-Octets $c $statut 'application/json; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes($texte)) }

function Invoke-Relais($c, $adresse, $entete, $cle, $figer) {
  if ($cache.ContainsKey($adresse)) { Send-Octets $c 200 'application/json; charset=utf-8' $cache[$adresse]; return }
  $q = New-Object Net.Http.HttpRequestMessage 'Get', $adresse
  [void]$q.Headers.TryAddWithoutValidation($entete, $cle)
  try { $r = $client.SendAsync($q).GetAwaiter().GetResult() }
  catch { Send-Json $c 504 '{"erreur":"reseau"}'; return }
  $o = $r.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
  $s = [int]$r.StatusCode
  if ($s -eq 200 -and $figer) { if ($cache.Count -gt 300) { $cache.Clear() }; $cache[$adresse] = $o }
  if ($r.Headers.RetryAfter -and $r.Headers.RetryAfter.Delta) { $c.Response.Headers.Add('Retry-After', [string][int]$r.Headers.RetryAfter.Delta.TotalSeconds) }
  Send-Octets $c $s 'application/json; charset=utf-8' $o
}

$l = New-Object Net.HttpListener
$l.Prefixes.Add($url)
try { $l.Start() } catch {
  Write-Host "Impossible de demarrer : le site est peut-etre deja lance. Ouvre $url"
  if (-not $SansNavigateur) { Start-Process $url }
  exit 1
}
Write-Host "Riftspike est lance : $url"
Write-Host 'Garde cette fenetre ouverte. Ferme-la pour arreter le site.'
if (-not $SansNavigateur) { Start-Process $url }

while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $chemin, $requete = $c.Request.RawUrl -split '\?', 2
    $arg = @{}
    foreach ($p in ("$requete" -split '&')) { $k, $v = $p -split '=', 2; if ($k) { $arg[$k] = [Uri]::UnescapeDataString("$v") } }
    if ($c.Request.HttpMethod -ne 'GET') { Send-Json $c 405 '{"erreur":"methode"}' }
    elseif ($chemin -eq '/api/etat') {
      $a = if (Read-Cle 'RIOT') { 'true' } else { 'false' }; $b = if (Read-Cle 'HENRIK') { 'true' } else { 'false' }
      Send-Json $c 200 "{`"riftspike`":true,`"lol`":$a,`"val`":$b}"
    }
    elseif ($chemin -eq '/api/lol') {
      $p = "$($arg['p'])"; $cle = Read-Cle 'RIOT'
      if (-not $cle) { Send-Json $c 401 '{"erreur":"cle"}' }
      elseif ("$($arg['h'])" -cnotmatch $hotes -or -not ($riot | Where-Object { $p -cmatch $_ })) { Send-Json $c 400 '{"erreur":"adresse"}' }
      else { Invoke-Relais $c "https://$($arg['h']).api.riotgames.com$p" 'X-Riot-Token' $cle ($p -cmatch '/matches/[A-Z0-9]+_\d+') }
    }
    elseif ($chemin -eq '/api/val') {
      $p = "$($arg['p'])"; $cle = Read-Cle 'HENRIK'
      if (-not $cle) { Send-Json $c 401 '{"erreur":"cle"}' }
      elseif (-not ($valo | Where-Object { $p -cmatch $_ })) { Send-Json $c 400 '{"erreur":"adresse"}' }
      else { Invoke-Relais $c "https://api.henrikdev.xyz$p" 'Authorization' $cle $false }
    }
    else {
      # Fichiers du site uniquement : cles.txt et les scripts ne sont pas servis
      $n = [Uri]::UnescapeDataString($chemin).TrimStart('/'); if (-not $n) { $n = 'index.html' }
      $f = [IO.Path]::GetFullPath((Join-Path $base $n)); $x = [IO.Path]::GetExtension($f).ToLower()
      if ($f.StartsWith($base + '\') -and $types.ContainsKey($x) -and (Test-Path -LiteralPath $f -PathType Leaf)) { Send-Octets $c 200 $types[$x] ([IO.File]::ReadAllBytes($f)) }
      else { Send-Json $c 404 '{"erreur":"introuvable"}' }
    }
  } catch { try { $c.Response.StatusCode = 500 } catch {} }
  finally { try { $c.Response.Close() } catch {} }
}
