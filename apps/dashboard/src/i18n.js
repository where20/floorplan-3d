// 界面文案的中文翻译。
//
// 英文原文当键：词典里 key 就是界面里原本的英文字符串，翻译查不到就原样返回。
// 这样上游作者的改动不会和这里打架——他新加的英文句子自动还是英文，
// 想要中文时往词典里补一条即可。
//
// 组合句（带变量的那种）在 RULES 里按模式翻译；整句替换不动的地方，
// 就把每个词单独翻、拼起来还是中文。
//
// 改成英文：把 LANG 改成 'en' 就行。

export const LANG = 'zh';

/**
 * 属性里的值是给人看的，不是给机器看的：这些属性写进去时顺手翻译。
 * 放在这里而不是 dom.js，是为了 dom.js 和这里的补丁共用一份。
 */
export const TEXT_ATTRS = new Set(['title', 'aria-label', 'placeholder', 'alt', 'label']);

/* ---------- 词典 ---------- */

const ZH = {
  // 面板：开关、状态
  Off: '关闭', On: '开启', 'On · light and fan': '开启 · 灯和风扇',
  OFF: '关闭', idle: '待机', 'room temp': '室温',
  'On · light only': '开启 · 只有灯', 'On · fan only': '开启 · 只有风扇', 'On · strings off': '开启 · 拉绳全关',
  'On (blades turn when powered)': '开启（通电后扇叶转）', 'On (light runs when powered)': '开启（通电后灯亮）',
  'Off (blades stay still)': '关闭（扇叶不转）', 'Off (light stays dark)': '关闭（灯不亮）',
  Idle: '待机', Charging: '充电中', 'Not charging': '未充电',
  Cool: '制冷', Heat: '制热', Dry: '除湿', Fan: '送风', Auto: '自动',
  Low: '低', Medium: '中', High: '高', Turbo: '强劲',
  Cooler: '降温', Warmer: '升温',
  Swing: '摆风', L1: 'L1', L2: 'L2', L3: 'L3', L4: 'L4', L5: 'L5',
  Warm: '暖', Warmth: '色温', White: '白光', Colour: '颜色', 'LED colour': '灯泡颜色',
  'Colour temperature': '色温', 'white temperature': '白光色温',
  'Default 3000 K': '默认 3000 K', 'Warmth (K) — 2200 candle-warm · 6500 daylight': '色温 (K) — 2200 烛光暖 · 6500 日光白',
  'Colour (hex, optional)': '颜色（hex，可选）', 'Or a colour (a tinted bulb or shade)': '或指定颜色（彩色灯泡或灯罩）',

  // 面板：标题与按钮
  'All on': '全部开启', 'All off': '全部关闭', 'All lights (default)': '所有灯（默认）',
  'All ACs': '所有空调', 'Lights off': '关灯', 'Lights on': '开灯', 'lights on': '盏灯亮着',
  'Everything on / off': '全部开关', Apply: '应用', 'Apply selected': '应用所选',
  Cancel: '取消', Close: '关闭', 'Close details': '收起详情', Done: '完成', Save: '保存',
  'Save & apply': '保存并应用', 'Save and close': '保存并关闭', 'Save & fetch devices': '保存并读取设备',
  'Keep editing': '继续编辑', 'Discard changes': '放弃修改', 'Leave as is': '保持原样',
  'Load floor plan…': '载入户型…', 'Import…': '导入…', 'Export…': '导出…', 'Plan imported — review it and press “Save & apply”': '户型已导入——检查后按“保存并应用”',
  'Plan exported': '户型已导出', 'Save and close': '保存并关闭', 'Nothing new.': '没有新东西。',
  'Nothing selected': '没有选中任何东西', Selected: '已选中', Copy: '复制', Copied: '已复制',
  'Copy for a chat': '复制给聊天助手', Remove: '移除', 'Remove this floor': '删除这一层',
  Add: '添加', 'Add a floor': '加一层', 'Add a room': '加一个房间', 'Add a room first': '先加一个房间',
  'Add a room to start.': '先加一个房间开始吧。', 'Add to the plan': '加进户型', 'Add from gallery': '从相册添加',
  'Add what you want:': '想加什么就写什么：', Duplicate: '复制一份', Duplicated: '已复制',
  Next: '下一步', Previous: '上一步', Back: '返回', 'Back to the dashboard': '回到仪表盘',
  Open: '打开', 'Open the guide': '打开说明', 'Open Connections': '打开连接', 'Open passage': '通道',
  'Try again': '重试', 'Look again': '再看看', 'Ask before turning on': '开启前先问',
  'Ask before turning off': '关闭前先问', 'Ask before turning on or off': '开关前先问',
  'Start AI Access': '启动 AI 接入', 'Stop AI Access': '停止 AI 接入', 'AI access…': 'AI 接入…',
  'AI Access': 'AI 接入', 'AI access': 'AI 接入', 'AI Access failed to start': 'AI 接入启动失败',
  'AI Access stopped': 'AI 接入已停止', 'Start AI Access to get the address': '启动 AI 接入以获取地址',
  'Start AI Access to get the link': '启动 AI 接入以获取链接', 'New link': '新链接',
  'Your private link': '你的专属链接', 'Link is live': '链接已生效', Stopped: '已停止',
  'Stopped — the link no longer works': '已停止——链接不再有效',
  'Stop ends it at once — the address itself stops existing. Each start makes a new one.': '停止会立刻结束它——这个地址也就不存在了。每次启动都会生成一个新的。',
  'Stop the link automatically': '自动停止链接', 'An AI assistant has access — click to manage': '有 AI 助手已接入——点击管理',
  'Connect an assistant': '连接一个助手', Connecting: '连接中', 'Connecting…': '连接中…',
  Connected: '已连接', 'Connected to': '已连接到', 'Connected, but no lamps, air conditioners or temperature sensors were found.': '已连接，但没有找到灯、空调或温度传感器。',
  'Connected, but this account has no devices yet.': '已连接，但这个账号还没有设备。',
  'Nothing yet. Start AI Access, give the link to an assistant, and watch it work here.': '还没有动静。启动 AI 接入，把链接给助手，就能在这儿看到它的动作。',
  'Waiting for your assistant. What it reads and does shows up here, live.': '等你的助手。它读了什么、做了什么，都会实时显示在这里。',
  'How it works': '怎么用', 'Private by design': '私密是设计出来的',
  'Rebuild rooms from photos, move furniture, add devices — always undoable': '照照片重画房间、挪家具、加设备——随时能撤销',
  'Open at login': '开机时打开', 'Open at login — allow in Settings…': '开机时打开——需要在设置里允许…',
  'Quit House Control': '退出 House Control', 'Settings…': '设置…', 'Edit home…': '编辑这个家…',
  'Reveal plan file': '显示户型文件', 'Refresh dashboard (load updates)': '刷新仪表盘（加载更新）',
  'Refresh devices': '刷新设备', 'Reload the dashboard on this device to apply': '在这台设备上重载仪表盘以生效',
  'Edit the plan and its devices': '编辑户型和设备', 'Home settings': '家设置', 'Global settings of this plan': '这个户型的全局设置',
  'My home': '我的家', 'Whole home': '整个家', 'Your 3D home': '你的 3D 家', 'This Home Assistant': '这个 Home Assistant',
  'House Control': 'House Control', 'Home Assistant': 'Home Assistant', 'Home name': '家的名字',
  'Name it': '起个名字', Name: '名称', 'Name': '名称',

  // 面板：设备与房间
  Lamp: '灯', Light: '灯', Lights: '灯', 'Lights and plugs': '灯和插座',
  'Ceiling fan': '吊扇', 'Floor fan': '落地扇', Fan: '风扇', 'Air conditioner': '空调',
  'Air conditioners': '空调', Thermostat: '温控器', 'Thermostat (wall screen)': '温控器（壁挂屏）',
  'Wall air conditioner': '壁挂空调', 'Presence sensor': '人体传感器', 'Temperature sensors': '温度传感器',
  'Bike': '自行车', Outlet: '插座', 'Wall switch': '墙壁开关', 'Switch or outlet': '开关或插座',
  'Switch (input_boolean)': '开关（input_boolean）', 'On/off button': '开关按钮',
  'Real device': '真实设备', 'Real devices': '真实设备', 'Linked to a real device': '已连到真实设备',
  'Not linked — simulated': '未连接——模拟', 'Not active: dimmed in 3D (its furniture still shows) and left out of the dashboard’s room filter.': '未启用：在 3D 里变暗（家具照常显示），也不进仪表盘的房间筛选。',
  'Active (part of the smart home)': '启用（属于智能家居）', 'Show human (presence sensors)': '显示人形（人体传感器）',
  'Someone there (occupancy)': '有人（占用）', 'In bed (optional)': '在床上（可选）',
  'Mounted on wall': '装在墙上', 'Has a light': '带灯', 'Fixture': '灯具',
  'Fan pull-string': '风扇拉绳', 'Light pull-string': '灯拉绳', 'Part of room': '属于房间',
  'Decoration only': '纯装饰', 'Device default': '设备默认', 'Device': '设备', Items: '物件',
  Room: '房间', Rooms: '房间', 'Room temperature': '室温', 'Room on this device': '这台设备上的房间',
  Scene: '场景', Scenes: '场景', 'New scene': '新场景', 'New light': '新灯', 'New room': '新房间',
  Group: '分组', 'Group · ': '分组 · ', 'Lights, climate and scenes': '灯光、空调与场景',
  'Where your real lamps and air conditioners live': '你真实的灯和空调住的地方',
  'Its lamps, air conditioners and thermometers appear here. Link them like any other device.': '它的灯、空调和温度计会出现在这里。像连别的设备一样连上就行。',
  'No devices in this room yet': '这个房间还没有设备', 'Everything it runs: Zigbee, Matter, Nest, Xiaomi, Sonoff…': '它能带的东西：Zigbee、Matter、Nest、小米、Sonoff…',
  'Tuya, Smart Life and the many brands built on them': '涂鸦 / Smart Life，以及建在它们上面的众多品牌',
  'One close photo of every lamp, switch, outlet and device.': '每盏灯、每个开关插座和设备，都拍一张近照。',
  'Only a Home Assistant admin can upload scans.': '只有 Home Assistant 管理员才能上传扫描。',
  'Open this page from Home Assistant to upload.': '从 Home Assistant 打开这个页面才能上传。',
  'Open this page from Home Assistant to link real devices (this is the browser preview).': '从 Home Assistant 打开这个页面才能连真实设备（现在是浏览器预览）。',

  // 面板：开关与定时
  'Auto-off': '自动关闭', 'Auto-off is off': '自动关闭未启用', 'Turn off in': '将在', 'Turns off in': '将在',
  'No timer running': '没有计时器在跑', 'Switched off by an automation after a while': '被自动化过一会儿关掉了',
  'the plug switches itself off after a while': '这个插座过一会儿自己关', 'Auto-off ': '自动关闭 ',
  'after it comes on': '亮起后', 'after ': '在 ', 'as fast as it can': '能多快就多快',
  ' s + sampling': ' 秒 + 采样', 'top ': '顶部 ', ' %': ' %', 'Colour sampled every': '颜色采样间隔',
  'Colour follows': '颜色跟随', 'Light that follows': '跟随的灯', 'follows the picture': '跟随画面',
  'its colour comes from the top of the TV screen': '它的颜色取自电视画面顶部', 'takes the colour of the top of the screen': '取屏幕顶部的颜色',
  'Backlight from the picture': '背光跟随画面', 'Follow the TV picture': '跟随电视画面',
  'Top band of the picture': '画面顶部区域', 'Fade': '渐变', 'Instant': '立刻',
  'White': '白光', 'Room ': '室温 ', 'inside': '内', 'Idle': '待机',
  'Measured': '实测', 'None — estimated': '无——估算', 'Distance (optional)': '距离（可选）',
  'Moving (optional)': '移动（可选）', 'Power': '电源', 'Powered by': '供电来自',
  'is powered by ': '供电来自 ', 'not a plain switch': '不是普通开关', '(a plain switch)': '（普通开关）',
  'is a plain switch': '是普通开关', 'No switch or outlet set for it yet (editor → Powered by)': '还没给它设开关或插座（编辑器 → 供电来自）',
  'Nothing under it: it stands at its own height.': '底下没有东西：它按自己的高度立着。',
  'Over a ': '架在 ', ', but placed by its own height.': ' 上，但按自己的高度摆放。',

  // 面板：显示设置
  Display: '显示', 'Display settings': '显示设置', 'Display: layout, graphics, refresh': '显示：布局、画质、刷新',
  Layout: '布局', Performance: '性能', Quality: '画质', 'Controls: full height or half': '控件：全高或半高',
  'Side by side': '并排', 'Flat controls': '扁平控件', 'Whole floor · zoom in / out': '整层 · 放大/缩小',
  'Move around': '环视', 'Move around · zoom': '环视 · 缩放', 'Scroll · ⌘ scroll or pinch': '滚动 · ⌘ 滚轮或双指',
  'Scroll · Ctrl+scroll': '滚动 · Ctrl+滚轮', 'Ctrl+scroll': 'Ctrl+滚轮', 'Touch: hold it + twist a second finger': '触摸：按住并转动第二根手指',
  'Reset view': '重置视角', 'Show the whole floor': '显示整层', 'Full screen': '全屏', 'Full screen off': '退出全屏',
  'Full screen on this device': '这台设备全屏', 'Full screen on this device · tap again to leave': '这台设备全屏·再点一次退出',
  'Brightness': '亮度', 'Resolution when still (pixels per screen point)': '静止时的分辨率（每屏幕点像素数）',
  'Resolution while moving': '移动时的分辨率', 'Lock to 60 fps': '锁定 60 fps', 'Sharpen after moving': '停下后锐化',
  'Light budget': '灯光预算', 'Light culling': '灯光剔除', 'Light shadows': '灯光阴影',
  'Lamps casting shadows, at most': '投影的灯，最多', 'Sun shadows': '太阳阴影', 'Sun shadow detail': '太阳阴影精度',
  'Fast lamp shadows': '快速灯光阴影', 'Smooth edges': '平滑边缘', 'Merge static parts': '合并静态部件',
  'Bloom around lit lamps': '亮灯周围的辉光', 'Lean glow': '精简辉光', 'Glow': '辉光',
  'a quarter-resolution bloom instead of the full one': '用四分之一分辨率的辉光代替完整辉光',
  'draws at most 60 times a second, even on 90 / 120 Hz screens: smoother and cooler': '每秒最多画 60 次，90/120 Hz 屏也一样：更顺滑也更省电',
  'the costliest: each lamp re-checks shadows every frame': '最贵的一项：每盏灯每帧都要重算阴影',
  'while moving at ': '移动时 ', '× (': '×（', 'fps': 'fps', ' draws': ' 次绘制', 'CPU ': 'CPU ',
  ' ms': ' 毫秒', 'p90 ': 'p90 ', 'fast shaders ': '快速着色器 ', 'GPU unknown': 'GPU 未知',
  'Graphics on this device': '这台设备的显卡', 'low power': '低功耗', 'Low power': '低功耗',
  'Low power (old tablets)': '低功耗（旧平板）', 'Full (glow, lamp shadows)': '完整（辉光、灯光阴影）',
  'Full': '完整', 'measuring for 4 s…': '测量中，约 4 秒…', 'Frame rate': '帧率', 'Graphics fallback: ': '图形回退：',
  '. Refresh to try again.': '。刷新页面重试。', 'drawing ': '正在以 ', ' at ': ' × 绘制（屏幕 ',
  '×)': '×）', 'Sharpen': '锐化', 'Bloom': '辉光',

  // 面板：杂项
  'Screen off': '关屏', 'Screen off, like its timeout': '像超时一样关屏',
  'Screen off, like its timeout (tap to wake)': '像超时一样关屏（点一下唤醒）',
  'This screen is not set up in Browser Mod': 'Browser Mod 里没登记这块屏', 'Screen off: ': '关屏失败：',
  'Bedside Lamp': '床头灯', 'Reset': '重置', 'Demo mode': '演示模式', 'On your network': '在你的局域网里',
  'Over the internet': '通过互联网', 'This Mac only': '只限这台电脑', 'Use this Mac only': '只在这台电脑上用',
  'This Mac': '这台电脑', 'On your network': '在你的局域网里', 'Internet': '互联网',
  'Connect': '连接', 'Pair': '配对', Pairing: '配对中', 'Signed in': '已登录',
  'Signed in as you, through the dashboard': '通过仪表盘以你的身份登录', 'Sign out': '退出登录',
  'Sign in with the Smart Life app': '用 Smart Life App 登录', 'Talking to Smart Life…': '正在和 Smart Life 通信…',
  'Asking for the devices…': '正在询问设备…', 'Loading your devices…': '正在读取你的设备…',
  'Looking for Home Assistant…': '正在寻找 Home Assistant…', 'Looking for Hue Bridges…': '正在寻找 Hue 网关…',
  'Not connected': '未连接', Offline: '离线', Online: '在线', '(offline)': '（离线）',
  'Nothing new.': '没有新东西。', 'No photos yet': '还没有照片', 'Take a photo': '拍张照',
  'How to shoot': '怎么拍', '15–25 photos is plenty.': '15–25 张就够了。',
  'Stand in each corner and shoot toward the opposite corner.': '站在每个角落，朝对角拍。',
  'Walk along each wall, a photo every metre, each overlapping the last by half.': '沿着每面墙走，每米拍一张，每张和上一张重叠一半。',
  'Use the normal 1× lens, landscape, lights on.': '用普通 1× 镜头，横拍，开着灯。',
  'From your iPhone': '用你的 iPhone', 'From X': '从 X', 'To X': '到 X', 'From Z': '从 Z', 'To Z': '到 Z',
  'Upload & build plan': '上传并生成户型', 'Queuing the scan…': '扫描排队中…', 'Recent scans': '最近的扫描',
  'Scan a room': '扫描一个房间', 'Scan a room with photos': '用照片扫描房间', 'Scan proposal': '扫描提案',
  'Review in editor': '在编辑器里看', 'Could not load the scan proposal: ': '读不出扫描提案：',
  'Add from gallery': '从相册添加', 'Uploading ': '正在上传 ', ' of ': ' / ', '…': '…',
  ' upload failed (HTTP ': ' 上传失败（HTTP ', '): ': '）：', 'Nothing new.': '没有新东西。',
  'Could not read the file: ': '读不出这个文件：', 'Could not find Home Assistant’s bars here (open it from the House 3D dashboard)': '这里找不到 Home Assistant（请从 House 3D 仪表盘打开）',
  'Could not open this home': '打不开这个家', '3D view failed to start': '3D 视图启动失败',
  'Editor failed to start': '编辑器启动失败', 'Scan page failed to start': '扫描页启动失败',
  'AI Access failed to start': 'AI 接入启动失败', 'Something went wrong.': '出了点问题。',
  'Not found': '没找到', 'Found, not on the plan': '找到了，但不在户型里',
  'This device was not found in its platform right now.': '这台设备现在在它的平台里找不到。',
  'no functions reported': '没有报告任何功能', 'Not connected': '未连接',
  'Remembered for this browser only': '只在这个浏览器里记住',
  'Remind me': '提醒我', 'Yes': '是', 'No': '否', 'OK': '好',
  'Turn on': '开启', 'Turn off': '关闭', 'Turn 90°': '转 90°', 'Duplicate · turn 90° · turn 15°': '复制 · 转 90° · 转 15°',
  'Turn it (sticks at 15° steps)': '旋转它（15° 一档）', 'Right-drag': '右键拖动', 'Nudge 5 cm · 50 cm': '微调 5 厘米 · 50 厘米',
  'Tap again to remove': '再点一次移除', 'Tap to select · drag what is selected · drag its round handle to turn it · pinch to zoom': '点选 · 拖动选中的东西 · 拖它的圆把手来旋转 · 双指缩放',
  'Drag the empty plan · middle-drag · Space+drag': '拖动空白处平移 · 中键拖动 · 空格+拖动',
  'Tap a room, a lamp or anything else on the plan.': '点户型上的房间、灯或任何东西。',
  'N': '北', 'X': '东', 'Z': '南',
  'Position, m': '位置，米', 'Position & size, m': '位置与尺寸，米', 'Width, m': '宽度，米',
  'Depth': '深度', 'Height': '高度', 'Height (auto if empty)': '高度（留空自动）', 'Rotation, °': '旋转，度',
  'Length, m': '长度，米', 'Strip length, m': '灯带长度，米', 'Head, m': '头部高度，米',
  'Sill, m': '窗台高，米', 'Wall height, m': '墙高，米', 'Ceiling height, m': '层高，米',
  'Inner walls shown, m': '显示内墙，米', 'Outdoor temperature, °C': '室外温度，°C',
  'Orientation': '朝向', 'Azimuth, °': '方位角，度', 'Elevation, °': '仰角，度',
  "True north, ° (clockwise from the plan’s up)": '真北，度（从户型上方顺时针）',
  'The short line on the plan marks the front. Rotation 0° faces south (towards the bottom of the plan).': '户型上的短线是正面。旋转 0° 朝南（朝向户型下方）。',
  'Walls facing the camera are cut away, so the azimuth decides which side of the home is open.': '朝向镜头的墙会被切掉，所以方位角决定哪一面是敞开的。',
  'Door': '门', 'Doors & windows': '门与窗', 'Window': '窗', 'A gap or a window in a wall': '墙上的一道口子或一扇窗',
  'Open passage': '通道', 'Flooring': '地板', 'Floor': '楼层', 'Floors': '楼层',
  'Floor above': '上一层', 'Floor above · below': '上层 · 下层', 'On floor': '位于楼层',
  'Ground floor': '一层', 'Basement': '地下室', 'First floor': '二层', 'Second floor': '三层',
  'Third floor': '四层', 'Fourth floor': '五层', 'Fifth floor': '六层', 'Building': '楼栋',
  'Furniture': '家具', 'Arrange': '整理', 'Moves': '移动', 'Move up': '上移', 'Move down': '下移',
  'Deselect · remove': '取消选择 · 移除', 'No snapping': '不吸附',
  'Dragging the unit on the plan snaps it to the nearest wall of its room.': '在户型上拖动时会吸附到房间最近的墙。',
  'Sit on the furniture under it': '坐在它下面的家具上', 'Critical': '关键设备',
  'Critical: All on/off, scenes and groups leave it alone': '关键设备：全部开关、场景和分组都不碰它',
  'Critical: bulk actions leave it alone': '关键设备：批量操作不碰它',
  'Critical: never switched by All on / All off, scenes or groups': '关键设备：全部开关、场景、分组都不会切换它',
  'Critical: All on/off, scenes and groups leave it alone': '关键设备：全部开关、场景和分组都不碰它',
  'a Hue Bridge on this network. No account needed': '局域网里的一个 Hue 网关。不需要账号',
  'Hue Bridge': 'Hue 网关', 'the Hue Bridge': '这个 Hue 网关', 'Bridge': '网关', 'Bridge address': '网关地址',
  'Press the round button on the bridge': '按网关上的圆按钮', 'None found by itself. Type its address below.': '没自动找到。在下面填它的地址。',
  'No bridge found by itself. Type its address below (the Hue app shows it under Settings → My Hue system).': '没自动找到网关。在下面填地址（Hue App 里在 设置 → 我的 Hue 系统）。',
  'A Hue Bridge on this network. No account needed': '局域网里的一个 Hue 网关。不需要账号',
  'Access token': '访问令牌', 'Access ID': 'Access ID', 'Access ID / Client ID': 'Access ID / Client ID',
  'Access Secret': 'Access Secret', 'Access Secret / Client Secret': 'Access Secret / Client Secret',
  'Long-lived access token': '长期访问令牌', 'User Code': '用户码', 'Show QR code': '显示二维码',
  'Smart Life login QR code': 'Smart Life 登录二维码', 'Smart Life account': 'Smart Life 账号',
  'Type it here and press “Show QR code”.': '填在这里，然后按“显示二维码”。',
  'Scan the code with the Smart Life app and confirm.': '用 Smart Life App 扫这个码并确认。',
  'Scan this code with the Smart Life app (the scan icon on the Home tab) and confirm the login. Waiting…': '用 Smart Life App 扫这个码（首页的扫一扫图标）并确认登录。等待中…',
  'Requesting a login code…': '正在申请登录码…', 'The code expired. Press “Show QR code” again.': '码过期了。再按一次“显示二维码”。',
  'Advanced: Tuya Cloud project instead': '高级：改用涂鸦云项目',
  'Set it up on your iPhone': '在你的 iPhone 上设置', 'Set up on your iPhone': '在你的 iPhone 上设置',
  'On the iPhone: House Control → Settings → Apple Home → Connect, and allow access to your Home data.': '在 iPhone 上：House Control → 设置 → Apple 家庭 → 连接，并允许访问你的家庭数据。',
  'Pair your iPhone with this Mac: right-click the menu bar icon → Pair Phone….': '把你的 iPhone 和这台电脑配对：右键菜单栏图标 → 配对 iPhone…。',
  'HomeKit and Matter accessories, through your iPhone': '通过你的 iPhone 接入 HomeKit 和 Matter 配件',
  'In Home Assistant, open your profile (your name at the bottom left) → Security.': '在 Home Assistant 里打开你的资料（左下角你的名字）→ 安全。',
  'Under “Long-lived access tokens” press Create token, name it “House Control”, copy it here.': '在“长期访问令牌”下面按 Create token，命名为“House Control”，复制到这里。',
  'In ChatGPT open': '在 ChatGPT 里打开', 'In Claude open': '在 Claude 里打开',
  'Settings → Apps & Connectors → Advanced': '设置 → 应用与连接器 → 高级',
  'Settings → Connectors → Add custom connector': '设置 → 连接器 → 添加自定义连接器',
  'In a chat choose Developer mode, add House Control, and talk to your home.': '在聊天里选开发者模式，添加 House Control，然后就能跟你的家说话了。',
  'In a chat, turn it on from the tools menu and ask away — or attach photos:': '在聊天里从工具菜单打开它，然后随便问——也可以附上照片：',
  'a connector named': '一个名为', 'with this MCP address and no authentication:': '的连接器，填这个 MCP 地址，不用认证：',
  'GET …/api/tools': 'GET …/api/tools', 'POST …/api/<tool>': 'POST …/api/<tool>',
  ', run one:': '，调用一个：', ', OpenAPI:': '，OpenAPI：', '…/openapi.json': '…/openapi.json',
  '— plain HTTP with JSON. Tools:': '—— 普通 HTTP 加 JSON。工具：',
  'Any agent or script': '任何 agent 或脚本', 'Any chat': '任意聊天',
  'Cursor, Windsurf, VS Code and other MCP clients': 'Cursor、Windsurf、VS Code 和其它 MCP 客户端',
  'Code & agents': '代码与 agent', 'Claude': 'Claude', 'Claude Code': 'Claude Code', 'ChatGPT': 'ChatGPT',
  'Copilot': 'Copilot', 'Gemini': 'Gemini', 'Perplexity': 'Perplexity', 'Grok': 'Grok',
  'and paste this address:': '并粘贴这个地址：', 'and paste it into a new conversation.': '并粘贴到新的对话里。',
  'above and paste it into a new conversation.': '上面，并粘贴到新的对话里。',
  'Paste it into any assistant with your request —': '把它和你的请求一起粘给任意助手——',
  '“here is my living room, rebuild it in 3D”': '“这是我的客厅，用 3D 重画一下”',
  '“dim the living room to 30% and cool the bedroom to 22°”': '“把客厅调到 30%，卧室制冷到 22°”',
  '“turn off every light except the bedroom”': '“关掉除卧室外所有的灯”',
  'Works with assistants that can open web pages: ChatGPT, Claude, Gemini, Perplexity, Grok.': '适用于能打开网页的助手：ChatGPT、Claude、Gemini、Perplexity、Grok。',
  'No developer mode? “Copy for a chat” works in any ChatGPT conversation that can browse.': '没有开发者模式？“复制给聊天助手”在任何能浏览的 ChatGPT 对话里都能用。',
  'Only apps on this Mac can open it: Claude Code, Cursor, VS Code, LM Studio, your own scripts. See': '只有这台电脑上的应用能打开它：Claude Code、Cursor、VS Code、LM Studio、你自己的脚本。见',
  'Runs on this Mac. No House Control server, no account, nothing stored anywhere else.': '跑在这台电脑上。没有 House Control 服务器，没有账号，别处也不存。',
  'Device IDs and sign-ins never leave the Mac. Cloudflare only relays the encrypted connection.': '设备 ID 和登录信息从不离开这台电脑。Cloudflare 只转发加密连接。',
  'The link holds a 128-bit secret. Without it every address answers “not found”.': '链接里藏着一个 128 位密钥。没有它，任何地址都只会回答“未找到”。',
  'Over the internet, your Mac is reached through Cloudflare’s free quick tunnel (': '通过互联网时，你的电脑走 Cloudflare 的免费快速隧道（',
  ', about 20 MB, from Cloudflare’s GitHub). No Cloudflare account is needed.': '，约 20 MB，从 Cloudflare 的 GitHub 下载。不需要 Cloudflare 账号。',
  'Get Cloudflare’s tunnel once': '一次性获取 Cloudflare 隧道', 'Opening a private tunnel…': '正在开启私有隧道…',
  'Or in Terminal:': '或者在终端里：', 'brew install cloudflared': 'brew install cloudflared',
  'The assistant reads the guide behind the link and opens the matching action links. Watch them land below.': '助手会读链接后面的说明，并打开对应的动作链接。看它们落在这里。',
  'Rebuild rooms from photos, move furniture, add devices — always undoable': '照照片重画房间、挪家具、加设备——随时能撤销',
  'Everything already sits where the photos show it.': '东西都已经放在照片里的位置了。',
  'What it can do': '它能做什么', 'What it may do': '它可以做什么',
  'Do what the user asks, nothing more.': '只做用户要求的，别多做。',
  'Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.': '插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。',

  // 编辑器
  'Plan': '户型', 'Rooms': '房间', 'Room': '房间', 'New room': '新房间', 'Furniture': '家具',
  'Devices': '设备', 'Lights': '灯', 'Scenes': '场景', 'Floors': '楼层', 'Floor': '楼层',
  'One big room': '一整个大房间', 'Split in two': '一分为二', 'Split in two, with a door between': '一分为二，中间加一道门',
  'Too small to split': '太小，分不开', 'Copy the rooms of ': '复制 ', ' rooms': ' 的房间',
  ', or start with one room as big as it and divide it up.': '，或者先画一个一样大的房间再自己分。',
  'Takes its ': '带走它的 ', ' rooms with their lamps, ACs, furniture, doors and windows.': ' 个房间，连灯、空调、家具、门窗一起。',
  'rooms copied from ': ' 个房间，复制自 ', ' rooms · floor ': ' 个房间 · 楼层 ',
  ' of ': ' / ', ' is empty': ' 是空的', ' rooms': ' 个房间',
  'shows faintly under this floor, with its stairs, so walls and stairs line up.': '在这层下面淡淡地显示，带它的楼梯，这样墙和楼梯对得上。',
  'Undo': '撤销', 'Undo · redo': '撤销 · 重做', Redo: '重做', 'Redo (': '重做（', 'Undo (': '撤销（',
  'Unsaved changes': '有未保存的改动', 'Unsaved changes — press again to leave without saving': '有未保存的改动——再点一次就离开，不保存',
  '· unsaved changes': '· 有未保存的改动', 'Save them before closing? Saved plans reach your paired computer too.': '关之前先保存吗？保存的户型也会同步到你配对的那台电脑。',
  'Saved': '已保存', 'Saved to Home Assistant': '已保存到 Home Assistant',
  'Saved — the menu bar panel now shows this home': '已保存——菜单栏面板现在显示这个家',
  'Nothing new.': '没有新东西。', 'Reset': '重置', 'Forget this list': '忘掉这份清单',
  'Close': '关闭', 'Cancel': '取消', 'Done': '完成', 'Save': '保存', 'Save & apply': '保存并应用',
  'Apply': '应用', 'Apply selected': '应用所选', 'Delete': '删除', 'Remove': '移除',
  'Duplicate': '复制', 'Duplicated': '已复制', 'Name': '名称', 'Name it': '起个名字',
  'Type': '类型', 'Icon': '图标', 'Details': '详情', 'Move up': '上移', 'Move down': '下移',
  'Move around': '环视', 'Rotate': '旋转', 'Turn 90°': '转 90°',
  'Duplicate · turn 90° · turn 15°': '复制 · 转 90° · 转 15°',
  'Turn it (sticks at 15° steps)': '旋转它（15° 一档）',
  'Tap again to remove': '再点一次移除', 'Nudge 5 cm · 50 cm': '微调 5 厘米 · 50 厘米',
  'Nothing selected': '没有选中任何东西', 'Deselect · remove': '取消选择 · 移除',
  'Delete': '删除', 'Copy': '复制', 'Copied': '已复制', 'Paste': '粘贴', 'Cut': '剪切',
  'Undo home edit': '撤销这次编辑', 'Undid the last floor plan change': '已撤销上一次户型改动',
  'Nothing new.': '没有新东西。', 'Edit the plan and its devices': '编辑户型和设备',
  'Home settings': '家设置', 'Global settings of this plan': '这个户型的全局设置',
  'Rooms and furniture': '房间和家具', 'Devices and scenes': '设备和场景',
  'Real device': '真实设备', 'Smart Life device': 'Smart Life 设备',
  'Pick a lamp or an AC on the plan, choose its device under “Smart Life device”, then press “Save & apply”.': '在户型上选一盏灯或一台空调，在“Smart Life 设备”里选它的设备，然后按“保存并应用”。',
  'Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.': '插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。',
  'On/off sends the linked Smart Life Tap-to-Run IR commands. Power state is estimated.': '开关会发送关联的 Smart Life Tap-to-Run 红外指令。电源状态是估算的。',
  'This lamp cannot change colour itself, so pick what its bulb looks like: the 3D view and its tile glow in this colour.': '这盏灯自己不能变色，所以选一个它灯泡的样子：3D 视图和它的方块会用这个颜色发光。',
  'its colour comes from the top of the TV screen': '它的颜色取自电视画面顶部',
  'Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.': '插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。',
  'Wait': '等一下', 'Waiting for your assistant. What it reads and does shows up here, live.': '等你的助手。它读了什么、做了什么，都会实时显示在这里。',
  'Not a valid plan: ': '不是合法的户型：', 'The floor plan could not be loaded. Fix the file and reload, or pick another plan from the menu bar icon.': '户型读不出来。修好文件再重载，或者从菜单栏图标换一个户型。',
  'Browser preview: the plan was downloaded instead of applied': '浏览器预览：户型被下载了，没有真的应用',
  'Plan exported': '户型已导出', 'Plan imported — review it and press “Save & apply”': '户型已导入——检查后按“保存并应用”',
  'Import…': '导入…', 'Export…': '导出…',
  'Everything already sits where the photos show it.': '东西都已经放在照片里的位置了。',
  'Copy the rooms of ': '复制 ', ', or start with one room as big as it and divide it up.': '，或者先画一个一样大的房间再自己分。',
  'rooms copied from ': ' 个房间，复制自 ',
  'Drawn as floor of “': '画作 “', '”: no wall where they touch, and its lamps count as that room\'s.': '” 的地板：相接处不画墙，它的灯算那个房间的。',
  'rooms · floor ': ' 个房间 · 楼层 ', ' of ': ' / ', 'click for its settings': '点击打开设置',
  'drag across a light tile to dim it, or ': '在灯的方块上横拖可以调光，或者', ' the lamp in the 3D view to toggle.': '在 3D 视图里点灯来开关。',
  'Tap to select · drag what is selected · drag its round handle to turn it · pinch to zoom': '点选 · 拖动选中的东西 · 拖它的圆把手来旋转 · 双指缩放',
  'Drag the empty plan · middle-drag · Space+drag': '拖动空白处平移 · 中键拖动 · 空格+拖动',
  'Ctrl+scroll': 'Ctrl+滚轮', 'Scroll · Ctrl+scroll': '滚动 · Ctrl+滚轮',
  'No snapping': '不吸附', 'Snap': '吸附',
  'Dragging the unit on the plan snaps it to the nearest wall of its room.': '在户型上拖动时会吸附到房间最近的墙。',
  'Sitting on the furniture under it': '坐在它下面的家具上', 'Sit on the furniture under it': '坐在它下面的家具上',
  'Auto-off ': '自动关闭 ', ' after it comes on': ' 亮起后', 'Switched off by an automation after a while': '被自动化过一会儿关掉了',
  'the plug switches itself off after a while': '这个插座过一会儿自己关',
  'Has a light': '带灯', 'Mounted on wall': '装在墙上', 'Fan pull-string': '风扇拉绳', 'Light pull-string': '灯拉绳',
  'Decoration only': '纯装饰', 'Device default': '设备默认', 'Powered by': '供电来自',
  'no switch or outlet set for it yet (editor → Powered by)': '还没给它设开关或插座（编辑器 → 供电来自）',
  'Nothing under it: it stands at its own height.': '底下没有东西：它按自己的高度立着。',
  'Over a ': '架在 ', ', but placed by its own height.': ' 上，但按自己的高度摆放。',
  'Sill, m': '窗台高，米', 'Head, m': '头部高度，米', 'Strip length, m': '灯带长度，米',
  'Wall height, m': '墙高，米', 'Ceiling height, m': '层高，米', 'Inner walls shown, m': '显示内墙，米',
  'Outdoor temperature, °C': '室外温度，°C', 'Home name': '家的名字',
  'Wall switch': '墙壁开关', Outlet: '插座', 'On/off button': '开关按钮',
  'Switch (input_boolean)': '开关（input_boolean）', 'Switch or outlet': '开关或插座',
  'Presence sensor': '人体传感器', 'Show human (presence sensors)': '显示人形（人体传感器）',
  'In bed (optional)': '在床上（可选）', 'Distance (optional)': '距离（可选）', 'Moving (optional)': '移动（可选）',
  'Active (part of the smart home)': '启用（属于智能家居）',
  'Not active: dimmed in 3D (its furniture still shows) and left out of the dashboard’s room filter.': '未启用：在 3D 里变暗（家具照常显示），也不进仪表盘的房间筛选。',
  'Critical': '关键设备', 'Critical: All on/off, scenes and groups leave it alone': '关键设备：全部开关、场景和分组都不碰它',
  'Critical: never switched by All on / All off, scenes or groups': '关键设备：全部开关、场景、分组都不会切换它',
  'Default 3000 K': '默认 3000 K', 'LED colour': '灯泡颜色', 'Colour (hex, optional)': '颜色（hex，可选）',
  'Or a colour (a tinted bulb or shade)': '或指定颜色（彩色灯泡或灯罩）',
  'Colour temperature': '色温', 'Warmth (K) — 2200 candle-warm · 6500 daylight': '色温 (K) — 2200 烛光暖 · 6500 日光白',
  'is a plain switch': '是普通开关', '(a plain switch)': '（普通开关）',
  'Enter': '回车', 'Escape': 'Esc', 'Backspace': '退格', 'Arrow': '方向键',
  'ArrowUp': '↑', 'ArrowDown': '↓', 'ArrowLeft': '←', 'ArrowRight': '→',
  'Page Up · Page Down': 'Page Up · Page Down', 'PageUp': 'PageUp', 'PageDown': 'PageDown',
  'Shift+': 'Shift+', 'Ctrl+': 'Ctrl+', 'Alt': 'Alt', 'Space': '空格',
  'Undo (⌘Z)': '撤销（⌘Z）', 'Redo (⇧⌘Z)': '重做（⇧⌘Z）',
  'New room': '新房间', 'New light': '新灯', 'New scene': '新场景', 'New link': '新链接',
  'Rooms': '房间', 'Furniture': '家具', 'Devices': '设备', 'Lights': '灯', 'Scenes': '场景',
  'Floors': '楼层', 'Floor': '楼层', 'Ground floor': '一层', 'Basement': '地下室',
  'First floor': '二层', 'Second floor': '三层', 'Third floor': '四层',
  'Fourth floor': '五层', 'Fifth floor': '六层', 'Floor above': '上一层',
  'Floor above · below': '上层 · 下层', 'On floor': '位于楼层', 'Building': '楼栋',
  'Add a floor': '加一层', 'Remove this floor': '删除这一层',
  'Below': '下面', 'below.': '下面。', 'Arrangement': '排布', 'Arrange': '整理', 'Moves': '移动',

  // 扫描页
  'Scan a room': '扫描一个房间', 'Take a photo': '拍张照', 'Add from gallery': '从相册添加',
  'Upload & build plan': '上传并生成户型', 'How to shoot': '怎么拍', '15–25 photos is plenty.': '15–25 张就够了。',
  'Stand in each corner and shoot toward the opposite corner.': '站在每个角落，朝对角拍。',
  'Walk along each wall, a photo every metre, each overlapping the last by half.': '沿着每面墙走，每米拍一张，每张和上一张重叠一半。',
  'Use the normal 1× lens, landscape, lights on.': '用普通 1× 镜头，横拍，开着灯。',
  'No photos yet': '还没有照片', 'Recent scans': '最近的扫描', 'Review in editor': '在编辑器里看',
  'Scan proposal': '扫描提案', 'Queuing the scan…': '扫描排队中…',
  'Could not load the scan proposal: ': '读不出扫描提案：',
  'Only a Home Assistant admin can upload scans.': '只有 Home Assistant 管理员才能上传扫描。',
  'Open this page from Home Assistant to upload.': '从 Home Assistant 打开这个页面才能上传。',
  'photo': '张照片', 'photos': '张照片',
  ' m · seen in ': ' 米 · 在 ', ' photo': ' 张照片里看到',
  'Automatic (now ': '自动（当前 ', 'Connected to': '已连接到', 'Paired with': '已配对',
  'Matched what it can do: ': '匹配到它能做的：', 'Matched: an on/off switch': '匹配到：普通开关',
  'device': '个设备', 'devices': '个设备', 'devices from ': '个设备，来自 ',
  'devices in your account': '你账号里的设备', 'devices · sent ': '个设备 · 已发送 ',
  'connected': '已连接', 'disconnected': '未连接', 'copied': '已复制', 'copy': '复制',
  'removed · ': '已移除 · ', ' brings it back': ' 把它带回来', 'added': '已添加',
  'is empty': ' 是空的', 'rules': '规则', 'Rules': '规则',
  'Started from ': '起始于 ', ' · started ': ' · 开始于 ', 'waiting ': '等待 ',
  ' s': ' 秒', 'found': '已找到', 'not found now': '现在没找到',
  'linked to real devices': '连到真实设备', 'room': '房间', 'rooms': '房间',
  'floors': '楼层', 'lights': '盏灯', 'ACs': '台空调',

  // 岛屿 / 小组件 / kiosk
  'Move around · zoom': '环视 · 缩放', 'Whole floor · zoom in / out': '整层 · 放大/缩小',
  'Reset view': '重置视角', 'Widget': '小组件', 'Kiosk': '看板模式',
  'The controls open on it and come back to it after 2 minutes without a touch.': '控件会打开它，2 分钟没人碰就回到它。',
  'Touch and hold a light for brightness and colour': '按住灯可以调亮度和颜色',
  'No devices in this room yet': '这个房间还没有设备',
  'Switch and dim lights, set air conditioners, run scenes': '开关调光灯、设置空调、运行场景',

  // 连接 / 编辑器连接页
  Connections: '连接', 'Connect': '连接', 'Disconnect': '断开', 'Open Connections': '打开连接',
  'Connected': '已连接', 'Not connected': '未连接', 'Signing in…': '登录中…', 'Signed in': '已登录',
  'Sign out': '退出登录', 'Server': '服务器', 'Address': '地址', 'Client ID': 'Client ID',
  'Client secret': 'Client secret', 'Username': '用户名', 'Password': '密码', 'Token': '令牌',
  'Home Assistant': 'Home Assistant', 'Philips Hue': 'Philips Hue', 'Apple Home': 'Apple 家庭',
  'Smart Life': 'Smart Life', 'Tuya': '涂鸦', 'Local': '本地', 'Local address': '本地地址',
  'e.g. 10.0.0.20': '例如 10.0.0.20', 'e.g. aB12cD3': '例如 aB12cD3', '2-digit': '两位',
  'Search': '搜索', 'Filter': '筛选', 'Refresh': '刷新', 'Test': '测试',
  'Looks good': '没问题', 'Try again': '重试', 'Test connection': '测试连接',
  'How to connect': '怎么连接', 'Settings → Apps & Connectors → Advanced': '设置 → 应用与连接器 → 高级',

  // 零散的单词
  'off in': '后关闭', muted: '静音', 'No timer running': '没有计时器在跑',
  'Full': '完整', 'Auto': '自动', 'Default': '默认', All: '全部',
  'Whole home': '整个家',

  // 编辑器：分类与「添加」按钮
  Switch: '开关', Door: '门', Window: '窗', Stairs: '楼梯', Furniture: '家具', AC: '空调',
  Home: '整个家', '← Dashboard': '← 仪表盘',
  'Add room': '加房间', 'Add lamp': '加灯', 'Add light': '加灯', 'Add switch': '加开关',
  'Add outlet': '加插座', 'Add device': '加设备', 'Add air conditioner': '加空调',
  'Add door': '加门', 'Add window': '加窗', 'Add stairs': '加楼梯', 'Add furniture': '加家具',
  'Add opening': '加开口', 'Add scene': '加场景', 'Add ac': '加空调',
  'Add to rooms': '加到房间', 'Add to lights': '加到灯', 'Add to air conditioners': '加到空调', 'Add to furniture': '加到家具',
  'Add to doors & windows': '加到门窗', 'Add to scenes': '加到场景',

  // 编辑器：家具与开口的类型名（显示用，不动数据里的 id）
  tvStand: '电视柜', rug: '地毯', sofa: '沙发', coffeeTable: '茶几', armchair: '扶手椅',
  plant: '绿植', bed: '床', nightstand: '床头柜', dresser: '斗柜', wardrobe: '衣柜',
  desk: '书桌', bathtub: '浴缸', toilet: '马桶', vanity: '洗手台', kitchen: '厨房',
  sideboard: '餐边柜', diningSet: '餐桌椅', stairs: '楼梯',
  // 设计层补齐的品类（共享建模层能建出来的那批）
  tv: '电视', cornerSofa: '转角沙发', beanBag: '懒人沙发', bayCushion: '飘窗垫',
  sideTable: '边几', roundTable: '圆桌', barStool: '吧椅', shoeCab: '鞋柜',
  stove: '燃气灶', kitchenSink: '水槽', dishwasher: '洗碗机', ovenColumn: '蒸烤箱',
  crib: '婴儿床', shower: '淋浴房', washer: '洗衣机', dryer: '烘干机',
  waterHeater: '热水器', officeChair: '办公椅', chair: '椅子', floorLamp: '落地灯',
  piano: '钢琴', treadmill: '跑步机', airCon: '柜机空调', acWall: '挂机空调',
  airPurifier: '空气净化器',
  door: '门', open: '通道口', window: '窗',

  // 编辑器：设置项与说明
  Orientation: '朝向', Building: '建筑', 'Default camera': '默认视角', Shortcuts: '快捷键',
  'True north, ° (clockwise from the plan’s up)': '正北，°（从户型图上方顺时针）',
  'Azimuth, °': '方位角，°', 'Elevation, °': '仰角，°',
  'Automatic (now full)': '自动（当前是完整）', 'Automatic (now low power)': '自动（当前是低功耗）',
  'Turns the sunlight: the 3D view follows Home Assistant’s sun (sun.sun) from this heading. The red N on the plan and on the 3D model’s base shows it.':
    '决定阳光方向：3D 视图按这个朝向跟随 Home Assistant 的太阳（sun.sun）。户型图和 3D 模型底座上那个红色的 N 就是它。',
  'Walls facing the camera are cut away, so the azimuth decides which side of the home is open.':
    '朝向镜头的墙会被切掉，所以方位角决定你从哪一侧看进这个家。',
  'Pick anything on the plan or in the list to edit it. “Save & apply” writes the plan to disk and reloads the menu bar panel. Coordinates are metres: x grows to the right (east), z grows downwards (south).':
    '在户型图或列表里点任何东西就能编辑。“保存并应用”会把户型写进磁盘并重载菜单栏面板。坐标单位是米：x 向右（东）增大，z 向下（南）增大。',
  'Tap anything on the plan, or find it under Items, to edit it. “Save” keeps the plan on this iPhone and sends it to your paired computer. Coordinates are metres: x grows to the right (east), z grows downwards (south).':
    '在户型图上点任何东西，或者到“物件”里找它，就能编辑。“保存”会把户型留在这台 iPhone 上，并发给你配对的电脑。坐标单位是米：x 向右（东）增大，z 向下（南）增大。',
  'Up to the floor above': '通向上一层', 'Real devices': '真实设备',

  // 编辑器：快捷键说明
  'Drag the empty plan · middle-drag · Space+drag': '拖空白户型图 · 中键拖动 · 空格+拖动',
  'Right-drag': '右键拖动',
  'Alt while dragging': '拖动时按住 Alt',
  'Zoom in': '放大', 'Zoom out': '缩小',
  'Turn it (15° steps; hold Alt: free)': '旋转（每步 15°；按住 Alt 自由转）',
  'Turn it (sticks at 15° steps)': '旋转（按 15° 一档卡住）',
  'Nudge 5 cm · 50 cm': '微调 5 厘米 · 50 厘米',
  'No snapping': '不吸附',
  'Floor above · below': '上一层 · 下一层',
  'Deselect · remove': '取消选中 · 删除',
  'Duplicate · turn 90° · turn 15°': '复制 · 转 90° · 转 15°',

  // AI 接入控制台
  'Let ChatGPT, Claude or any AI assistant see and run your home — through a private link that lives only as long as you want it to.':
    '让 ChatGPT、Claude 或任何 AI 助手看见并操控你的家——通过一条私密链接，你想让它活多久就活多久。',
  'For photos of your rooms and edits to the 3D model, connect it as a connector (Claude, ChatGPT) instead — that needs more than opening links.':
    '想让你助手上传房间照片、改 3D 模型，请改用连接器方式接入（Claude、ChatGPT）——光开链接不够。',
  'Make a new link; the current one stops working': '新建一条链接；当前这条会失效',
  Activity: '活动', Never: '从不',
};

/* ---------- 组合句：按模式替换 ---------- */

const RULES = [
  // 时长本身也要翻，所以组合句里先 t() 一层
  // "1h26" / "25m" / "45s" —— 3D 画布上的倒计时牌子，短的
  [/^(\d+)h(\d{2})$/, (m) => `${m[1]}时${m[2]}分`],
  [/^(\d+)m$/, (m) => `${m[1]}分`],
  [/^(\d+)s$/, (m) => `${m[1]}秒`],
  // "2 h 5 min" / "30 min" / "1 h" —— 面板上给人看的时长
  [/^(\d+) h (\d+) min$/, (m) => `${m[1]} 小时 ${m[2]} 分钟`],
  [/^(\d+) h$/, (m) => `${m[1]} 小时`],
  [/^(\d+) min$/, (m) => `${m[1]} 分钟`],
  [/^0 min$/, (m) => '0 分钟'],
  // "X · off in 1h26"  ->  "X · 1时26分 后关闭"
  [/^(.*) · off in (.+)$/, (m) => `${m[1]} · ${t(m[2])} 后关闭`],
  // "Off · Room 21°"
  [/^(.*) · Room (.+)°$/, (m) => `${m[1]} · 室温 ${m[2]}°`],
  [/^Room (.+)°$/, (m) => `室温 ${m[1]}°`],
  [/^(.*) · Idle$/, (m) => `${m[1]} · 待机`],
  // "Turn X off?"
  [/^Turn (.+) off\?$/, (m) => `要关掉${m[1]}吗？`],
  // "“name” switches it off 5 min after it comes on."
  [/^“(.*)” switches it off (.+) after it comes on\.$/, (m) => `“${m[1]}”会在亮起 ${t(m[2])} 后关掉它。`],
  // "Auto-off 30 min after it comes on"
  [/^Auto-off (.+) after it comes on$/, (m) => `亮起 ${t(m[1])} 后自动关闭`],
  // "X follows the picture"
  [/^(.+) follows the picture$/, (m) => `${m[1]} 跟随画面`],
  // "X is not in Home Assistant right now"
  [/^(.+) is not in Home Assistant right now$/, (m) => `${m[1]}现在不在 Home Assistant 里`],
  // "X is powered by Y"
  [/^(.+) is powered by (.+)$/, (m) => `${m[1]} 的供电来自 ${m[2]}`],
  // "Group · N lamps"
  [/^Group · (.+) lamps$/, (m) => `分组 · ${m[1]} 盏灯`],
  // "X · started Y (Z)"
  [/^(.+) · started (.+) \((.+)\)$/, (m) => `${m[1]} · 开始于 ${m[2] === 'low power' ? '低功耗' : m[2] === 'full' ? '完整' : m[2]}（${m[3]}）`],
  // "X h Y min left" / "X min left"
  [/^(.+) h (.+) min left$/, (m) => `${m[1]} 小时 ${m[2]} 分`],
  [/^(.+) min left$/, (m) => `${m[1]} 分钟`],
  // "after X"
  [/^after (.+)$/, (m) => `${t(m[1])} 后`],
  // "X · input Y"
  [/^(.+) · input (.+)$/, (m) => `${m[1]} · 输入 ${m[2]}`],
  // "X settings"
  [/^(.+) settings$/, (m) => `${m[1]} 设置`],
  // "X power" —— 空调/风扇的电源按钮
  [/^(.+) power$/, (m) => `${m[1]} 的电源`],
  // "Remote: X" / "Volume: X" / "Mute: X"
  [/^Remote: (.+)$/, (m) => `遥控器：${m[1]}`],
  [/^Volume: (.+)$/, (m) => `音量：${m[1]}`],
  [/^Mute: (.+)$/, (m) => `静音：${m[1]}`],
  [/^Screen off: (.+)$/, (m) => `关屏失败：${m[1]}`],
  [/^Graphics fallback: (.+)\. Refresh to try again\.$/, (m) => `图形回退：${m[1]}。刷新页面重试。`],
  [/^top (.+) %$/, (m) => `顶部 ${m[1]} %`],
  [/^(.+) s \+ sampling$/, (m) => `${m[1]} 秒 + 采样`],
  // "6 of 13" / "2 of 6"
  [/^(\d+) of (\d+)$/, (m) => `${m[1]} / ${m[2]}`],
  // "6 of 13 on" —— 顶部那行
  [/^(\d+) of (\d+) on$/, (m) => `${m[1]} / ${m[2]} 亮着`],
  // "· 6 of 13 on" —— 列表标题那一段
  [/^· (\d+) of (\d+) on$/, (m) => `· ${m[1]} / ${m[2]} 亮着`],
  // "整个家 · 6 of 13 on" —— 一整句
  [/^(.+) · (\d+) of (\d+) on$/, (m) => `${m[1]} · ${m[2]} / ${m[3]} 亮着`],
  // "Bedroom 2 lights" —— 分组名
  [/^(.+) lights$/, (m) => `${m[1]} 的灯`],
  // "lights on · AC 21°"
  [/^lights on · AC (.+)°$/, (m) => `盏灯亮着 · 空调 ${m[1]}°`],
  // "N rooms · floor X of Y"
  [/^(.+) rooms · floor (.+) of (.+)$/, (m) => `${m[1]} 个房间 · 第 ${m[2]} 层，共 ${m[3]} 层`],
  // "N rooms copied from X"
  [/^(.+) rooms copied from (.+)$/, (m) => `${m[1]} 个房间，复制自 ${m[2]}`],
  // "X m · seen in Y photo"
  [/^(.+) m · seen in (.+) photo/, (m) => `${m[1]} 米 · 在 ${m[2]} 张照片里看到`],
  // "X: N devices · tap to switch, press and hold for brightness and colour"
  [/^(.+): (.+) devices · tap to switch, press and hold for brightness and colour$/,
    (m) => `${m[1]}：${m[2]} 个设备 · 点一下开关，按住调亮度和颜色`],
  // "N photos"
  [/^(.+) photos$/, (m) => `${m[1]} 张照片`],
  // "X m"
  [/^(.+) m$/, (m) => `${m[1]} 米`],

  /* ---- 编辑器 / 控制台里的组合句 ---- */
  // "Undo (Ctrl+Z)" / "Redo (Ctrl+Y)" / "Zoom in (Ctrl++ or Ctrl+scroll)"
  [/^Undo \((.+)\)$/, (m) => `撤销（${m[1]}）`],
  [/^Redo \((.+)\)$/, (m) => `重做（${m[1]}）`],
  [/^Zoom in \((.+)\)$/, (m) => `放大（${m[1]}）`],
  [/^Show the whole floor \((.+)\)$/, (m) => `显示整层（${m[1]}）`],
  // "Remove tvStand" —— 家具名也要翻
  [/^Remove (.+)$/, (m) => `移除${t(m[1])}`],
  // "1 connected" / "6 rooms" / "3 rules" / "2 floors"
  [/^(\d+) connected$/, (m) => `${m[1]} 个已连接`],
  [/^(\d+) rooms$/, (m) => `${m[1]} 个房间`],
  [/^(\d+) rules$/, (m) => `${m[1]} 条规则`],
  [/^(\d+) floors$/, (m) => `${m[1]} 层`],
  [/^(\d+) hours?$/, (m) => `${m[1]} 小时`],
  [/^(\d+) mins?$/, (m) => `${m[1]} 分钟`],
  // 编辑器顶部的状态条
  [/^(.+) rooms · (.+) lights · (.+) ACs ·$/, (m) => `${m[1]} 个房间 · ${m[2]} 盏灯 · ${m[3]} 台空调 ·`],
  [/^(.+) linked to real devices$/, (m) => `${m[1]} 个连到真实设备`],
  // 楼层的说明
  [/^Takes its (\d+) rooms with their lamps, ACs, furniture, doors and windows\.$/,
    (m) => `带上它的 ${m[1]} 个房间，以及房间里的灯、空调、家具、门窗。`],
  // 显卡信息（中间夹着硬件名）
  [/^This device's graphics chip: (.+)\. Low power draws at normal resolution without the glow effect and lamp shadows \(the sun still casts them\)\. Stored on this device only\.$/,
    (m) => `这台设备的显卡：${m[1]}。低功耗用普通分辨率绘制，没有辉光和灯光阴影（太阳依然会投影）。只保存在这台设备上。`],
  // 3D 芯片上的空调状态
  [/^(Heat|Cool|Dry|Fan|Auto) · (.+)° inside$/, (m) => `${t(m[1])} · 室内 ${m[2]}°`],
];

/* ---------- 对外 ---------- */

/**
 * 界面文案的中文翻译。查不到就原样返回（英文），所以上游新加的文案不会变空白。
 */
export function t(s) {
  if (LANG === 'en' || typeof s !== 'string' || !s) return s;
  const direct = ZH[s];
  if (direct !== undefined) return direct;

  // 前后空白留着（'Turns off in '、' · 6 of 13 on' 这种），中间拿去掉空白的版本去查
  const core = s.trim();
  if (!core) return s;
  const lead = s.slice(0, s.length - s.trimStart().length);
  const trail = s.slice(s.trimEnd().length);
  const inner = ZH[core];
  if (inner !== undefined) return lead + inner + trail;
  for (const [re, fn] of RULES) {
    const m = re.exec(core);
    if (m) return lead + fn(m) + trail;
  }
  return s;
}

/** 设置文本（textContent），顺便翻译。 */
export function setText(el, text) {
  if (el) el.textContent = t(text);
  return el;
}

export const isZh = () => LANG === 'zh';

/* ---------- 把 DOM 的文字入口统一接管 ----------
 *
 * 这个 app 的文字到处是动态拼的：textContent =、replaceChildren(...)、append(...)，
 * 一处一处包 t() 会漏掉几十个地方。所以在 DOM 的三个写入口上包一层，
 * 谁往界面上写字都自动过一遍词典。
 *
 * 只影响"往 DOM 里放字符串"这一件事；读回来还是原样（中文就是中文）。
 */
let installed = false;
export function installDomI18n() {
  if (installed || typeof Node === 'undefined') return;
  installed = true;
  const tx = (v) => (typeof v === 'string' ? t(v) : v);

  const desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  if (desc && desc.set) {
    Object.defineProperty(Node.prototype, 'textContent', {
      configurable: true,
      get: desc.get,
      set(v) { desc.set.call(this, tx(v)); },
    });
  }
  // append / prepend / replaceChildren 是 ParentNode mixin 带来的，
  // 实际定义在 Element.prototype 上（Node.prototype 上没有），所以两处都要试。
  for (const proto of [globalThis.Element?.prototype, globalThis.DocumentFragment?.prototype, globalThis.Node?.prototype]) {
    if (!proto) continue;
    for (const name of ['append', 'prepend', 'replaceChildren']) {
      const orig = proto[name];
      if (typeof orig !== 'function') continue;
      Object.defineProperty(proto, name, {
        configurable: true,
        writable: true,
        value: function (...args) { return orig.apply(this, args.map(tx)); },
      });
    }
  }
  // 直接 setAttribute 的文字属性（绕过了 h()）也要翻。
  const elProto = globalThis.Element?.prototype;
  const setAttr = elProto && elProto.setAttribute;
  if (typeof setAttr === 'function') {
    Object.defineProperty(elProto, 'setAttribute', {
      configurable: true,
      writable: true,
      value: function (name, value) {
        return setAttr.call(this, name, TEXT_ATTRS.has(name) ? tx(value) : value);
      },
    });
  }
}

// 装上就够了：谁 import 这个模块，谁的界面就是中文的
installDomI18n();
