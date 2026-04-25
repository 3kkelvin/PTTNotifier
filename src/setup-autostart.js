import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';

const appName = 'PTTNotifier';
const workingDir = process.cwd();
const tempPs1 = path.join(os.tmpdir(), `setup_ptt_autostart_${Date.now()}.ps1`);

// 定義完整的 PowerShell 腳本內容
const psScript = `
$WshShell = New-Object -ComObject WScript.Shell
$ShortcutPath = "$HOME\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\${appName}.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "node.exe"
$Shortcut.Arguments = "${path.join(workingDir, 'src', 'app.js').replace(/\\/g, '\\\\')}"
$Shortcut.WorkingDirectory = "${workingDir.replace(/\\/g, '\\\\')}"
$Shortcut.WindowStyle = 7
$Shortcut.IconLocation = "${path.join(workingDir, 'icon.png').replace(/\\/g, '\\\\')}"
$Shortcut.Save()
Write-Host "成功建立啟動快捷方式"
`;

console.log('正在設定開機啟動...');

try {
  // 1. 寫入暫存的 ps1 檔案
  fs.writeFileSync(tempPs1, psScript, { encoding: 'utf8' });

  // 2. 執行該 ps1 檔案
  const command = `powershell -ExecutionPolicy Bypass -File "${tempPs1}"`;
  
  exec(command, (err, stdout, stderr) => {
    // 3. 刪除暫存檔
    if (fs.existsSync(tempPs1)) fs.unlinkSync(tempPs1);

    if (err) {
      console.error('設定失敗:', err.message);
      console.error('錯誤詳情:', stderr);
    } else {
      console.log('成功！PTT Notifier 已加入開機啟動清單。');
    }
  });
} catch (e) {
  console.error('發生非預期錯誤:', e.message);
  if (fs.existsSync(tempPs1)) fs.unlinkSync(tempPs1);
}
