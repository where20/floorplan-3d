# 用一次设备码登录 GitHub：
#   1. gh 打印一次性代码（自动复制到剪贴板）
#   2. 在 https://github.com/login/device 粘贴代码 → Authorize
#   3. 终端回显 "Logged in as where20"，token 存进 Windows 凭据管理器
#
# 注意：这里不能把输出接到 Select-Object —— 那样会把 gh 的输出全攒到命令结束才吐，
# 设备码等不到就白等。直接写 stdout。
$ErrorActionPreference = 'Continue'
cmd /c "echo.| gh auth login --hostname github.com --git-protocol ssh --web --skip-ssh-key"
Write-Output '--- 登录结果 ---'
gh auth status
