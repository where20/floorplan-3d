export const challenges = [
  {
    id: 'balanced',
    name: '舒展的家',
    description: '留出舒展空间，让每一件家具都有位置。',
    goals: [
      { metric: 'furnitureCount', op: 'between', value: [12, 36], label: '家具保持在 12–36 件' },
      { metric: 'roomCoverage', op: 'gte', value: 70, label: '至少布置七成房间' },
      { metric: 'flooringCost', op: 'lte', value: 30000, label: '地面预算不超过 ¥30,000' },
      { metric: 'overlapCount', op: 'eq', value: 0, label: '检查家具是否互相重叠' }
    ]
  },
  {
    id: 'minimal',
    name: '轻盈留白',
    description: '删繁就简，用更少的物件布置日常。',
    goals: [
      { metric: 'furnitureCount', op: 'between', value: [1, 24], label: '家具控制在 24 件以内' },
      { metric: 'roomCoverage', op: 'gte', value: 50, label: '至少布置一半房间' },
      { metric: 'flooringCost', op: 'lte', value: 24000, label: '地面预算不超过 ¥24,000' },
      { metric: 'overlapCount', op: 'eq', value: 0, label: '检查家具是否互相重叠' }
    ]
  },
  {
    id: 'family',
    name: '全家入住',
    description: '让这套户型里的卧室与公共空间更完整。',
    goals: [
      { metric: 'roomCoverage', op: 'gte', value: 80, label: '至少布置八成房间' },
      { metric: 'bedroomsReady', op: 'eq', value: true, label: '每间卧室至少有 2 件家具' },
      { metric: 'flooringCost', op: 'lte', value: 36000, label: '地面预算不超过 ¥36,000' },
      { metric: 'overlapCount', op: 'eq', value: 0, label: '检查家具是否互相重叠' }
    ]
  },
  {
    id: 'flawless',
    name: '零瑕疵交付',
    description: '按施工图的标准自查：不挡门、不重叠、越摆越顺手。',
    goals: [
      { metric: 'inspectScore', op: 'gte', value: 90, label: '设计体检达到 90 分（A 级）' },
      { metric: 'criticalIssues', op: 'eq', value: 0, label: '没有挡门 / 重叠等硬伤' },
      { metric: 'roomCoverage', op: 'gte', value: 70, label: '至少布置七成房间' }
    ]
  },
  {
    id: 'host',
    name: '好客之家',
    description: '每个房间都有位置，招待朋友也不显拥挤。',
    goals: [
      { metric: 'furnitureCount', op: 'between', value: [20, 42], label: '家具控制在 20–42 件' },
      { metric: 'roomCoverage', op: 'gte', value: 90, label: '至少布置九成房间' },
      { metric: 'overlapCount', op: 'eq', value: 0, label: '检查家具是否互相重叠' }
    ]
  },
  {
    id: 'renovate',
    name: '结构改造家',
    description: '拆掉该拆的隔墙，把预算留给真正住得舒服的地方。',
    goals: [
      { metric: 'demolishedMeters', op: 'gte', value: 1.5, label: '至少拆改 1.5 m 非承重墙' },
      { metric: 'flooringCost', op: 'lte', value: 40000, label: '地面预算不超过 ¥40,000' },
      { metric: 'roomCoverage', op: 'gte', value: 70, label: '至少布置七成房间' }
    ]
  }
];
