# Renouvelle la cle Riot : ouvre le portail, attend que tu copies la nouvelle cle, puis l'ecrit dans cles.txt.
# La connexion et le bouton du portail restent a faire a la main : Riot les protege contre les robots.
# -SiBesoin : ne fait rien si la cle actuelle marche encore (utilise au lancement du site).
param([switch]$SiBesoin, [string]$Fichier = (Join-Path $PSScriptRoot 'cles.txt'))
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$forme = '^RGAPI-[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'

function Get-CleRiot {
  if (-not (Test-Path -LiteralPath $Fichier)) { return '' }
  foreach ($l in [IO.File]::ReadAllLines($Fichier)) { if ($l -match '^\s*RIOT\s*=\s*(\S+)\s*$') { return $Matches[1] } }
  return ''
}
# Ne touche qu'a la ligne RIOT= : le reste du fichier est conserve
function Set-CleRiot($cle) {
  $enc = New-Object Text.UTF8Encoding $false
  $t = if (Test-Path -LiteralPath $Fichier) { [IO.File]::ReadAllText($Fichier) } else { '' }
  if ($t -match '(?m)^[ \t]*RIOT[ \t]*=') { $t = [regex]::Replace($t, '(?m)^[ \t]*RIOT[ \t]*=[^\r\n]*', "RIOT=$cle") }
  else { $t = $t.TrimEnd() + "`r`nRIOT=$cle`r`n" }
  [IO.File]::WriteAllText($Fichier, $t.TrimStart(), $enc)
}
# 'ok', 'refusee' ou 'inconnu' (pas de reseau, panne chez Riot)
function Test-CleRiot($cle) {
  try {
    $null = Invoke-WebRequest 'https://euw1.api.riotgames.com/lol/status/v4/platform-data' -Headers @{ 'X-Riot-Token' = $cle } -UseBasicParsing -TimeoutSec 8
    return 'ok'
  } catch {
    $s = 0; if ($_.Exception.Response) { $s = [int]$_.Exception.Response.StatusCode }
    if ($s -eq 401 -or $s -eq 403) { return 'refusee' }
    return 'inconnu'
  }
}
function Test-Passer { try { return ([Console]::KeyAvailable -and [Console]::ReadKey($true).Key -eq 'Enter') } catch { return $false } }

$actuelle = Get-CleRiot
if ($SiBesoin) {
  # Pas de cle du tout : LoL n'est pas utilise, on ne derange pas
  if (-not $actuelle -or (Test-CleRiot $actuelle) -ne 'refusee') { return }
  Write-Host 'Ta cle Riot a expire (elle ne dure que 24 h).'
}
Write-Host ''
Write-Host '  1. Connecte-toi sur la page de Riot qui vient de s''ouvrir.'
Write-Host '  2. Coche la case anti-robot et clique sur "Regenerate API Key".'
Write-Host '  3. Clique sur "Copy".'
Write-Host ''
Write-Host 'La cle sera enregistree toute seule. Appuie sur Entree pour passer cette etape.'
Start-Process 'https://developer.riotgames.com/'

$fin = (Get-Date).AddMinutes(10)
while ((Get-Date) -lt $fin) {
  if (Test-Passer) { Write-Host 'Etape passee : la recherche LoL ne marchera pas avec l''ancienne cle.'; return }
  $c = ''; try { $c = "$(Get-Clipboard -Raw -ErrorAction Stop)".Trim() } catch {}
  if ($c -cmatch $forme -and $c -cne $actuelle) {
    if ((Test-CleRiot $c) -eq 'refusee') { Write-Host 'Riot refuse cette cle. Clique sur "Regenerate API Key", puis sur "Copy".'; $actuelle = $c }
    else { Set-CleRiot $c; Write-Host 'Nouvelle cle Riot enregistree dans cles.txt.'; return }
  }
  Start-Sleep -Milliseconds 700
}
Write-Host 'Aucune nouvelle cle copiee en dix minutes. Relance "Changer la cle Riot.bat" quand tu veux.'
