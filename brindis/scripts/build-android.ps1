# Construye el APK de depuración de Brindis.
# Uso: npm run android:apk
# Requisitos: Node 22+, Android SDK y JDK 21 (Capacitor 7).
# Si falta el JDK 21, lo descarga en .tools/ (solo la primera vez).

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Get-JavaMajor($exe) {
  if (-not (Test-Path $exe)) { return 0 }
  # cmd evita que PowerShell 5 convierta el stderr de "java -version" en un error
  $line = (& cmd /c "`"$exe`" -version 2>&1" | Select-Object -First 1)
  if ($line -match '"(\d+)') { return [int]$Matches[1] }
  return 0
}

function Find-Jdk21 {
  if ($env:JAVA_HOME) {
    $exe = Join-Path $env:JAVA_HOME 'bin\java.exe'
    if ((Get-JavaMajor $exe) -ge 21) { return $env:JAVA_HOME }
  }
  $stable = Join-Path $root '.tools'
  if (Test-Path $stable) {
    $cached = Get-ChildItem $stable -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue |
      Where-Object { (Get-JavaMajor (Join-Path $_.FullName 'bin\java.exe')) -ge 21 } |
      Select-Object -First 1
    if ($cached) { return $cached.FullName }
  }
  foreach ($p in @(
      'C:\Program Files\Android\Android Studio\jbr',
      'C:\Program Files\Eclipse Adoptium\jdk-21*',
      'C:\Program Files\Java\jdk-21*'
    )) {
    foreach ($dir in @(Get-Item $p -ErrorAction SilentlyContinue)) {
      if ((Get-JavaMajor (Join-Path $dir.FullName 'bin\java.exe')) -ge 21) { return $dir.FullName }
    }
  }
  return $null
}

# 1. JDK 21
$javaHome = Find-Jdk21
if (-not $javaHome) {
  Write-Host 'No se encontró un JDK 21. Descargando Temurin 21 en .tools/ ...'
  $tools = Join-Path $root '.tools'
  New-Item -ItemType Directory -Force $tools | Out-Null
  $zip = Join-Path $tools 'jdk21.zip'
  Invoke-WebRequest -Uri 'https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse' -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath $tools -Force
  Remove-Item $zip -Force
  $javaHome = (Get-ChildItem $tools -Directory -Filter 'jdk-21*' | Select-Object -First 1).FullName
}
$env:JAVA_HOME = $javaHome
Write-Host "JDK: $javaHome"

# 2. Android SDK
$sdk = $env:ANDROID_HOME
if (-not $sdk -and $env:ANDROID_SDK_ROOT) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) {
  $guess = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
  if (Test-Path $guess) { $sdk = $guess }
}
if (-not $sdk) {
  throw 'No se encontró el Android SDK. Instala Android Studio o define ANDROID_HOME.'
}
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
Write-Host "Android SDK: $sdk"

# local.properties evita tener que configurar el SDK en cada terminal
$localProps = Join-Path $root 'android\local.properties'
if (-not (Test-Path $localProps)) {
  "sdk.dir=$($sdk -replace '\\', '/')" | Set-Content -Path $localProps -Encoding ASCII
}

# 3. Contenido y assets web
if (-not (Test-Path (Join-Path $root 'node_modules'))) { npm install }
npm run content
if ($LASTEXITCODE -ne 0) { throw 'Falló la generación de contenido.' }
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'Falló cap sync.' }

# 4. APK
Push-Location (Join-Path $root 'android')
try {
  # en algunas carpetas de Windows (Documentos con filtros de seguridad) Gradle no
  # puede crear su caché local; se usa una carpeta temporal para evitar el bloqueo
  $gradleCache = Join-Path $env:TEMP 'brindis-gradle-cache'
  .\gradlew.bat assembleDebug --no-daemon --project-cache-dir $gradleCache
  if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación de Android.' }
} finally {
  Pop-Location
}

$apk = Join-Path $root 'android\app\build\outputs\apk\debug\app-debug.apk'
Write-Host ''
Write-Host 'APK listo:' $apk
