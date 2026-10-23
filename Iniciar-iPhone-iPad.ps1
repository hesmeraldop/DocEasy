$ErrorActionPreference='Stop'
$doceasyNode=Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe'
if(-not(Test-Path -LiteralPath $doceasyNode)){$doceasyNode=(Get-Command node -ErrorAction Stop).Source}
$nodeMajor=[int]((& $doceasyNode -p 'process.versions.node.split(".")[0]') | Select-Object -Last 1)
if($nodeMajor -lt 24){throw 'Use Node 24 ou superior para iniciar o aplicativo móvel.'}
Write-Host 'DocEasy para iPhone/iPad: interface de demonstração pelo Expo Go.'
Write-Host 'Computador e aparelho precisam estar na mesma rede Wi-Fi.'
Write-Host 'No Expo Go: edição manual e simulação. Apple Speech e cofre nativo exigem compilação própria.'
Write-Host 'Use apenas dados fictícios. Encerre com Ctrl+C. Nenhum túnel público será criado.'
$env:EXPO_NO_TELEMETRY='1'
Push-Location (Join-Path $PSScriptRoot 'apps\ios')
try{& $doceasyNode node_modules/expo/bin/cli start --go --lan --port 8081 --max-workers 1}finally{Pop-Location}