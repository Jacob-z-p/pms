export const interests = ['刷题打卡', '考研自习', '英语口语', '前端开发', '摄影', '羽毛球', '读书交流', '数模竞赛']

export interface Partner {
  id: string
  name: string
  avatar: string
  background: string
  tags: string[]
  bio: string
  available: boolean
}

export const partners: Partner[] = [
  {
    id: 'lin', name: '林小满', avatar: 'avatar-lin.webp', background: '大三 · 计算机科学与技术',
    tags: ['刷题打卡', '前端开发', '英语口语'],
    bio: '最近在刷算法题，想找个搭子互相监督，也可以一起做小项目。', available: true,
  },
  {
    id: 'chen', name: '陈知远', avatar: 'avatar-chen.webp', background: '大四 · 软件工程',
    tags: ['考研自习', '刷题打卡', '数模竞赛'],
    bio: '常驻图书馆三楼，一起自习、交换复习计划，周末也可以约个小复盘。', available: true,
  },
  {
    id: 'xu', name: '许清禾', avatar: 'avatar-xu.webp', background: '大二 · 英语',
    tags: ['英语口语', '摄影', '读书交流'],
    bio: '想每周找人练一次口语，喜欢随手拍校园，也欢迎推荐你最近读的书。', available: false,
  },
  {
    id: 'zhou', name: '周以安', avatar: 'avatar-zhou.webp', background: '大三 · 统计学',
    tags: ['数模竞赛', '羽毛球', '刷题打卡'],
    bio: '想找伙伴练习数据分析和建模，休息时也可以一起打球。', available: true,
  },
]

export interface Team {
  id: string
  name: string
  tag: string
  intro: string
  place: string
  members: number
  capacity: number
}

export const sampleTeams: Team[] = [
  { id: 'algorithm', name: '算法百题打卡小组', tag: '刷题打卡', intro: '每周三道题，周日互相讲思路。有基础或刚入门都可以一起练。', place: '线上', members: 3, capacity: 6 },
  { id: 'library', name: '图书馆晚间自习队', tag: '考研自习', intro: '工作日晚上一起在图书馆自习，结束前交换当天的进度。', place: '图书馆', members: 2, capacity: 4 },
  { id: 'english', name: '校园英语角', tag: '英语口语', intro: '每周选一个轻松的话题开口聊，欢迎带上你感兴趣的主题。', place: '校园咖啡厅', members: 4, capacity: 8 },
]
