$ErrorActionPreference='Stop'
$processFile=Join-Path $PSScriptRoot '.run/processes.json'
if(-not(Test-Path -LiteralPath $processFile)){Write-Output 'No project-owned server record found.';exit}
$ownedProcesses=Get-Content -LiteralPath $processFile -Raw|ConvertFrom-Json
foreach($role in @('frontend','backend')){
 $processId=$ownedProcesses.$role
 if(-not $processId){continue}
 $serverProcess=Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction SilentlyContinue
 if(-not $serverProcess){continue}
 $recordedCommand=$ownedProcesses."${role}CommandLine"
 $recordedCreated=$ownedProcesses."${role}CreatedUtc"
 $matchesRecord=$recordedCommand -and $recordedCreated -and $serverProcess.CommandLine -ceq $recordedCommand -and $serverProcess.CreationDate.ToUniversalTime().ToString('o') -ceq $recordedCreated
 # Old records are accepted only for commands explicitly inside this project.
 # New records also allow a verified, adopted relative CLI without trusting a PID alone.
 $legacyOwned=-not $recordedCommand -and $serverProcess.CommandLine -and $serverProcess.CommandLine.IndexOf($PSScriptRoot,[StringComparison]::OrdinalIgnoreCase) -ge 0
 if($matchesRecord -or $legacyOwned){
  Stop-Process -Id $processId -ErrorAction SilentlyContinue
 }elseif($serverProcess){Write-Warning "Skipped PID $processId because its command does not belong to this project."}
}
Write-Output 'Stopped recorded WOC server processes.'
