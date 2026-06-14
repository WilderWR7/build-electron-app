[Setup]
AppName=WildSystems Inventory
AppVersion=1.0.0
DefaultDirName={pf}\WildSystems Inventory
DefaultGroupName=WildSystems Inventory
OutputDir=D:\programming\electron\build app\release
OutputBaseFilename=WildSystems-Inventory-Installer
Compression=lzma
SolidCompression=yes
PrivilegesRequired=admin

#define PgPassword "12345678"
#define PgPort "5434"
#define PgServiceName "WildSystemsPostgreSQL"
#define AppDbName "church"
#define AppDbUser "church"
#define AppDbPassword "12345678"
#define PgInstallDir "C:\Program Files\PostgreSQL\17"
#define SetupLogDir "{app}\logs"
#define PgSetupLog "{app}\logs\installer-postgres.log"

[Files]
Source: "D:\programming\electron\build app\release\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "D:\programming\electron\build app\installers\postgresql-17.10-2-windows-x64.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall

[Dirs]
Name: "{#SetupLogDir}"

[Icons]
Name: "{group}\WildSystems Inventory"; Filename: "{app}\WildSystems Inventory.exe"
Name: "{commondesktop}\WildSystems Inventory"; Filename: "{app}\WildSystems Inventory.exe"

[Run]
Filename: "{cmd}"; Parameters: "/C echo [%DATE% %TIME%] Starting PostgreSQL setup > ""{#PgSetupLog}"""; Flags: waituntilterminated runhidden
Filename: "{tmp}\postgresql-17.10-2-windows-x64.exe"; Parameters: "--mode unattended --unattendedmodeui none --superpassword ""{#PgPassword}"" --serverport {#PgPort} --servicename ""{#PgServiceName}"" --prefix ""{#PgInstallDir}"" --disable-components stackbuilder"; Flags: waituntilterminated; Check: PostgresNotInstalled; StatusMsg: "Installing PostgreSQL..."
Filename: "{cmd}"; Parameters: "/C echo [%DATE% %TIME%] Starting PostgreSQL service {#PgServiceName} >> ""{#PgSetupLog}"" && net start ""{#PgServiceName}"" >> ""{#PgSetupLog}"" 2>&1"; Flags: waituntilterminated runhidden; StatusMsg: "Starting PostgreSQL service..."
Filename: "{cmd}"; Parameters: "/C echo [%DATE% %TIME%] PostgreSQL installer finished. App will connect using bundled nest\.env. >> ""{#PgSetupLog}"""; Flags: waituntilterminated runhidden
Filename: "{app}\WildSystems Inventory.exe"; Flags: nowait postinstall skipifsilent

[Code]
function PostgresNotInstalled: Boolean;
begin
  Result := not FileExists(ExpandConstant('{#PgInstallDir}\bin\psql.exe'));
end;
