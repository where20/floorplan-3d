/* ============================================================
 *  render/devices.mjs — 可交互设备表（纯数据，零依赖）
 *
 *  3D 里能「点一下就有反应」的家电 / 灯具 / 柜子在此登记。
 *  kind 决定 scene3d.js 用哪套动画：
 *    screen  屏幕亮起（换自发光 + 程序生成的画面）
 *    lamp    灯罩 / 灯泡发光，外加一盏点光
 *    door    门板微开
 *    drum    滚筒旋转
 *    flap    导风板下摆 + 出风
 *    flame   灶眼蓝焰
 *    faucet  出水
 *  没登记的家具点了仍然只是选中，不会假装能开。
 *
 *  这里只放「是什么」，不放「怎么动」—— 动效属于渲染层，
 *  测试与服务端不需要 three.js 就能读这张表。
 * ============================================================ */

export const DEVICES = {
  tv:         {name:'电视', en:'TV', kind:'screen', on:'开机', off:'关屏'},
  floorlamp:  {name:'落地灯', en:'Floor lamp', kind:'lamp', on:'开灯', off:'关灯'},
  fridge:     {name:'冰箱', en:'Fridge', kind:'door', on:'开门', off:'关门'},
  washer:     {name:'洗衣机', en:'Washer', kind:'drum', on:'启动', off:'暂停'},
  dryer:      {name:'烘干机', en:'Dryer', kind:'drum', on:'启动', off:'暂停'},
  aircon:     {name:'柜机空调', en:'Floor AC', kind:'flap', on:'开机', off:'关机'},
  acwall:     {name:'挂机空调', en:'Wall AC', kind:'flap', on:'开机', off:'关机'},
  purifier:   {name:'净化器', en:'Air purifier', kind:'flap', on:'开机', off:'关机'},
  stove:      {name:'燃气灶', en:'Stove', kind:'flame', on:'点火', off:'关火'},
  ksink:      {name:'水槽', en:'Sink', kind:'faucet', on:'放水', off:'关水'},
  wardrobe:   {name:'衣柜', en:'Wardrobe', kind:'door', on:'开门', off:'关门'},
  cabinet:    {name:'收纳柜', en:'Cabinet', kind:'door', on:'开门', off:'关门'},
  shoecab:    {name:'鞋柜', en:'Shoe cabinet', kind:'door', on:'开门', off:'关门'},
  dresser:    {name:'梳妆台', en:'Dresser', kind:'door', on:'开门', off:'关门'},
  ovencol:    {name:'烤箱柜', en:'Oven column', kind:'door', on:'开门', off:'关门'},
  dishwasher: {name:'洗碗机', en:'Dishwasher', kind:'door', on:'开门', off:'关门'},
};

/** 该家具类型是否可以交互 */
export const isDevice = type => Object.prototype.hasOwnProperty.call(DEVICES, type);

/** 取设备描述，未登记返回 null。
 *  必须走 hasOwnProperty：直接 DEVICES[type] 会读到原型链上的 toString / constructor，
 *  结果是「一件叫 toString 的家具被当成设备」，开关逻辑静默走偏。 */
export const deviceOf = type => (isDevice(type) ? DEVICES[type] : null);

/** 设备类型清单（供 UI 判断是否需要显示「电源」按钮） */
export const deviceTypes = () => Object.keys(DEVICES);
