export const challenges = [
  {
    id: 'balanced',
    name: '平衡设计师',
    description: '兼顾完整功能、预算与结构克制。',
    goals: [
      { metric: 'furnitureCount', op: 'gte', value: 35, label: '布置至少 35 件家具' },
      { metric: 'furnishedRooms', op: 'gte', value: 8, label: '至少完成 8 个房间' },
      { metric: 'flooringCost', op: 'lte', value: 30000, label: '地面预算不超过 ¥30,000' },
      { metric: 'demolishedMeters', op: 'lte', value: 2, label: '拆墙控制在 2 米内' }
    ]
  },
  {
    id: 'minimal',
    name: '极简空间挑战',
    description: '用更少的物件完成可居住空间。',
    goals: [
      { metric: 'furnitureCount', op: 'between', value: [20, 38], label: '家具保持在 20–38 件' },
      { metric: 'furnishedRooms', op: 'gte', value: 7, label: '至少完成 7 个房间' },
      { metric: 'flooringCost', op: 'lte', value: 24000, label: '地面预算不超过 ¥24,000' },
      { metric: 'measureCount', op: 'gte', value: 2, label: '留下至少 2 条尺寸校验' }
    ]
  },
  {
    id: 'family',
    name: '全家入住挑战',
    description: '让三间卧室与公共空间都达到入住标准。',
    goals: [
      { metric: 'furnitureCount', op: 'gte', value: 42, label: '布置至少 42 件家具' },
      { metric: 'furnishedRooms', op: 'gte', value: 9, label: '至少完成 9 个房间' },
      { metric: 'bedroomsReady', op: 'eq', value: true, label: '三间卧室各有至少 3 件家具' },
      { metric: 'flooringCost', op: 'lte', value: 36000, label: '地面预算不超过 ¥36,000' }
    ]
  }
];
