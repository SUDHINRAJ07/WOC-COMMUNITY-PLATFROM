$ErrorActionPreference='Stop'
$projectRoot=$PSScriptRoot
$frontendRoot=Join-Path $projectRoot 'frontend'
$runRoot=Join-Path $projectRoot '.run'
New-Item -ItemType Directory -Path $runRoot -Force | Out-Null
$websiteUrl='http://127.0.0.1:4317'
$buildRoot=Join-Path $frontendRoot '.next'
$processFile=Join-Path $runRoot 'processes.json'
$backendRoot=Join-Path $projectRoot 'backend'

function Start-WocBackend {
 $listener=Get-NetTCPConnection -LocalPort 8317 -State Listen -ErrorAction SilentlyContinue|Select-Object -First 1
 if($listener){
  $existingApi=Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
  if(-not $existingApi -or -not $existingApi.CommandLine -or $existingApi.CommandLine.IndexOf($backendRoot,[StringComparison]::OrdinalIgnoreCase) -lt 0 -or $existingApi.CommandLine -notmatch 'manage\.py.*runserver'){throw 'Port 8317 is used by another application.'}
 }else{
  $api=Start-Process -FilePath (Join-Path $backendRoot '.venv/Scripts/python.exe') -ArgumentList @('manage.py','runserver','127.0.0.1:8317','--noreload') -WorkingDirectory $backendRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runRoot 'backend.log') -RedirectStandardError (Join-Path $runRoot 'backend-error.log')
 }
 for($check=0;$check -lt 20;$check++){
  try{
   $health=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8317/api/health/' -TimeoutSec 2
   if($health.StatusCode -eq 200){return (Get-NetTCPConnection -LocalPort 8317 -State Listen|Select-Object -First 1).OwningProcess}
  }catch{}
  Start-Sleep -Milliseconds 200
 }
 throw 'Backend did not become ready. Check .run/backend-error.log.'
}

# An already-running Node process may use a relative CLI path. Verify this
# project's unique production build as well as its process type before adoption.
function Test-WocBuildIdentity {
 $buildIdFile=Join-Path $buildRoot 'BUILD_ID'
 if(-not(Test-Path -LiteralPath $buildIdFile)){return $false}
 $buildId=(Get-Content -LiteralPath $buildIdFile -Raw).Trim()
 if($buildId -notmatch '^[A-Za-z0-9_-]+$'){return $false}
 $manifest=Join-Path $buildRoot "static/$buildId/_buildManifest.js"
 if(-not(Test-Path -LiteralPath $manifest)){return $false}
 try{
  $response=Invoke-WebRequest -Uri "$websiteUrl/_next/static/$buildId/_buildManifest.js" -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 3
  return $response.StatusCode -eq 200 -and [string]$response.Content -ceq (Get-Content -LiteralPath $manifest -Raw)
 }catch{return $false}
}

function Get-WocListener {
 $listener=Get-NetTCPConnection -LocalPort 4317 -State Listen -ErrorAction SilentlyContinue|Select-Object -First 1
 if(-not $listener){return $null}
 $serverProcess=Get-CimInstance Win32_Process -Filter "ProcessId = $($listener.OwningProcess)" -ErrorAction SilentlyContinue
 $commandLine=if($serverProcess){[string]$serverProcess.CommandLine}else{''}
 $isNextCommand=$commandLine -match '(?i)next[\\/].*\b(start|dev)\b|next-server|\bnext\s+(start|dev)\b'
 $isProjectPath=$commandLine.IndexOf($frontendRoot,[StringComparison]::OrdinalIgnoreCase) -ge 0
 $isWoc=$isNextCommand -and ($isProjectPath -or (Test-WocBuildIdentity))
 return [pscustomobject]@{ProcessId=$listener.OwningProcess;IsWoc=$isWoc}
}

function Save-WocProcesses([int]$frontendId,[int]$backendId){
 $record=@{frontend=$frontendId;backend=$backendId}
 foreach($role in @('frontend','backend')){
  $serverProcess=Get-CimInstance Win32_Process -Filter "ProcessId = $($record[$role])"
  if(-not $serverProcess){throw "The $role process stopped before it could be recorded."}
  $record["${role}CommandLine"]=[string]$serverProcess.CommandLine
  $record["${role}CreatedUtc"]=$serverProcess.CreationDate.ToUniversalTime().ToString('o')
 }
 $record|ConvertTo-Json|Set-Content -LiteralPath $processFile
}

function Test-WocWebsite {
 try{return (Invoke-WebRequest -Uri "$websiteUrl/" -UseBasicParsing -MaximumRedirection 0 -TimeoutSec 2).StatusCode -eq 200}
 catch{return $false}
}

$existing=Get-WocListener
if($existing){
 if(-not $existing.IsWoc){throw 'Port 4317 is used by another application. WOC did not stop or replace it.'}
 if(-not (Test-WocWebsite)){throw 'The existing WOC server is not responding successfully. Stop it and retry.'}
 $backendProcessId=Start-WocBackend
 Save-WocProcesses $existing.ProcessId $backendProcessId
 Write-Output "WOC is already running. Reusing $websiteUrl"
 exit 0
}

if(-not (Test-Path -LiteralPath (Join-Path $buildRoot 'BUILD_ID'))){throw 'Run npm run build inside frontend first.'}
$nextCli=Join-Path $frontendRoot 'node_modules/next/dist/bin/next'
if(-not(Test-Path -LiteralPath $nextCli)){throw 'Run npm install inside frontend first.'}
$nodePath=(Get-Command node.exe -ErrorAction Stop).Source
$backendProcessId=Start-WocBackend
$webProcess=Start-Process -FilePath $nodePath -ArgumentList @(('"'+$nextCli+'"'),'start','--hostname','127.0.0.1','--port','4317') -WorkingDirectory $frontendRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runRoot 'frontend.log') -RedirectStandardError (Join-Path $runRoot 'frontend-error.log')
for($attempt=0;$attempt -lt 30;$attempt++){
 $ready=Get-WocListener
 if($ready -and $ready.IsWoc -and (Test-WocWebsite)){
  Save-WocProcesses $ready.ProcessId $backendProcessId
  Write-Output "WOC website: $websiteUrl"
  exit 0
 }
 Start-Sleep -Milliseconds 200
}
throw 'WOC did not become ready. Check .run/frontend-error.log before retrying.'
