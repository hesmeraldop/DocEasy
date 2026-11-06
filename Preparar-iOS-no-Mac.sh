#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [ "$(uname -s)" != "Darwin" ]; then
  echo "A compilacao iOS requer um Mac com Xcode. No Windows use Iniciar-iPhone-iPad.cmd para a demonstracao Expo Go."
  exit 1
fi
command -v node >/dev/null || { echo "Instale Node 24 ou superior."; exit 1; }
node -e 'if(Number(process.versions.node.split(".")[0])<24)process.exit(1)' || { echo "Use Node 24 ou superior."; exit 1; }
xcodebuild -version
export EXPO_NO_TELEMETRY=1
npm ci
cd apps/ios
npm ci
node node_modules/typescript/bin/tsc --noEmit
echo "Conecte e desbloqueie o iPhone. O Xcode precisara de sua conta Apple para assinatura pessoal."
echo "Se a assinatura automatica falhar, configure Signing & Capabilities no workspace iOS pelo Xcode."
node node_modules/expo/bin/cli run:ios --device --configuration Release