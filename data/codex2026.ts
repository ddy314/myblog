// Auto-generated from verified 2026 CodeX rollout dataset (Beijing Time UTC+8).
// Privacy-scrubbed: no third-party real names or raw unreviewed user prompts.

export interface CodexMeta {
  total_tokens: number;
  cached_tokens: number;
  output_tokens: number;
  reasoning_tokens: number;
  human_tokens: number;
  subagent_tokens: number;
  total_threads: number;
  human_threads: number;
  subagent_threads: number;
  total_calls: number;
  human_msgs: number;
  human_chars: number;
  tool_calls: number;
  exec_calls: number;
  patch_calls: number;
  compactions: number;
  aborts: number;
  active_days: number;
  max_streak: number;
  max_streak_range: string;
}

export interface CodexTopic {
  id: string;
  name: string;
  color: string;
  tokens: number;
  pct: number;
  human_threads: number;
  msgs: number;
  tools: number;
  top_projects: { name: string; tokens: number }[];
}

export interface CodexCatchphrase {
  label: string;
  count: number;
  pct: number;
}

export interface CodexHour {
  hour: number;
  tokens: number;
  msgs: number;
  calls: number;
}

export interface CodexMonth {
  month: string;
  tokens: number;
  tok_per_msg: number;
  sub_pct: number;
  reason_pct: number;
  top_model: string;
  msgs?: number;
  threads?: number;
  active_days?: number;
  late_msgs?: number;
}

export interface CodexWeek {
  week: string;
  range: string;
  tokens: number;
  active_days: number;
  h_msgs: number;
  late_msgs: number;
  top_topic: string;
  top_topic_name: string;
  top_model: string;
  top_cwds: string[];
  summary: string;
}

export interface CodexEmotionalMonth {
  month: string;
  aborts: number;
  pushback_pct: number;
  praise_pct: number;
}

export interface CodexDayHour {
  hour: number;
  tokens: number;
  msgs: number;
}

export interface Codex2026Dataset {
  meta: CodexMeta;
  topics: CodexTopic[];
  keywords: {
    cn: { word: string; count: number }[];
    tech: { term: string; count: number }[];
    concepts: { label: string; count: number }[];
    catchphrases: CodexCatchphrase[];
  };
  hourly: CodexHour[];
  dow_hour: number[][];
  monthly: CodexMonth[];
  weekly: CodexWeek[];
  daily: [string, number, number, number, number][];
  models: { model: string; tokens: number }[];
  subagents: { name: string; count: number }[];
  context_switching: {
    multi_domain_days: number;
    pct_multi: number;
    tri_domain_days: number;
    pct_tri: number;
    peak_switch_day: string;
    peak_switch_domains: number;
    peak_switch_projects: number;
  };
  emotional_pulse: CodexEmotionalMonth[];
  day_0718_hourly: CodexDayHour[];
  day_1118_hourly: CodexDayHour[];
  spoken_monthly: { m: string; p: number }[];
}

export const TOPIC_SHORT_NAMES: Record<string, string> = {
  math_research: "前沿数学与自动定理证明",
  neurochess: "NeuroChess 神经象棋引擎",
  ml_systems: "AI / LLM 系统与学术研究",
  acgn_apps: "二次元 / 影音 / 创意产品",
  coursework: "大学硬核课程、论文与 PPT",
  opensource_pr: "开源社区与 Rust 批量 PR",
  linux_hack: "Arch Linux 工作站与工具",
  blog_writing: "个人博客与知识沉淀",
};

export interface CodexQuote {
  text: string;
  time: string;
  context: string;
  accent: string;
}

export const CODEX_QUOTES: CodexQuote[] = [
  {
    text: "什么意思？意思是直接用 sf 做搜索参考？那不就是作弊吗？给我回去继续做，不要再搞这样的小花招！",
    time: "2026.07.18 00:30",
    context: "NeuroChess · 反作弊名场面",
    accent: "#FF2E63",
  },
  {
    text: "注意全局的圆角统一。",
    time: "2026.06.19 03:04",
    context: "NexPlay · 凌晨三点的审美尊严",
    accent: "#A855F7",
  },
  {
    text: "继续，不闭环之前不许停止。",
    time: "2026.08.11 02:10",
    context: "math · 深夜证明死命令",
    accent: "#B4FF39",
  },
  {
    text: "那么我们目前剩下的这些「片儿」，还有多少是依然开放的？……关掉吧，全部。",
    time: "2026.12.04 / 12.13",
    context: "PR 清仓 · 语音输入名场面",
    accent: "#22D3EE",
  },
  {
    text: "我的 ppt 和发言稿哪里去了",
    time: "2026.05.24 02:18",
    context: "ml_Practice · 大学生深夜破防",
    accent: "#F59E0B",
  },
  {
    text: "没 token 了，赶快总结一下输出，我以后再做。",
    time: "2026.12.13 01:42",
    context: "paper · 2026 最应景收尾",
    accent: "#1DB954",
  },
];

export interface SoulPoint {
  code: string;
  title: string;
  text: string;
}

export const CODEX_SOUL_LIGHT: SoulPoint[] = [
  {
    code: "01",
    title: "罕见的「研究 × 工程 × 审美」三栖基因",
    text: "同一年内横跨数论形式化证明、TensorRT INT8 棋类推理、20 个 Rust 上游 PR 与 Wayland 影音客户端。这种打通理论、底层与产品审美的跨界能力极其稀缺。",
  },
  {
    code: "02",
    title: "顶级实证洁癖与反幻觉雷达",
    text: "天生免疫 AI 废话：07.18 抓包 Stockfish 作弊、坚持 Color-Paired Openings、严格区分 E<=200000 有限扫描与全局定理。不是被 AI 驯化，而是在驯化 AI 的诚实度。",
  },
  {
    code: "03",
    title: "12.8× 算力指挥官进化",
    text: "单句平均字数从千字缩至 171 字，撬动算力却暴涨 12.8 倍，打断键暴跌 87%——用一年完成了从「自己扛铲子」到「设计验收标准与调度多代理军团」的跃迁。",
  },
  {
    code: "04",
    title: "「世界不顺手就自己造」的浪漫",
    text: "不满输入法就造 natsu-typeless，嫌播放器丑就造 NexPlay，想要纯正终端音乐就用 Rust 重写网易云客户端，连抽卡特效都要 1:1 复刻。",
  },
  {
    code: "05",
    title: "从「死磕到底」到「利落止损」的成熟",
    text: "从 8 月的「不闭环不许停止」，到 12 月 13 日凌晨一句「关掉吧 全部」果断清零 7 个滞留 PR——开始懂得把最珍贵的注意力收束回主战场。",
  },
];

export const CODEX_SOUL_SHADOW: SoulPoint[] = [
  {
    code: "01",
    title: "触目惊心的「上下文切换税」",
    text: "47.7%（113/237 天）在同一天横跨 2+ 个完全不同领域，19.4%（46 天）一天跨 3+ 域；10 月 2 日单日连切 5 大领域 / 7 个项目。高频切线程正在暗中吞噬那些「只差最后 10% 封神」的项目。",
  },
  {
    code: "02",
    title: "「算力燃烧 != 理论闭环」的深渊诱惑",
    text: "多个超级巨线程单次吞掉 1.4 亿–6.1 亿 Token、压缩 14–19 次仍停在 partial。AI 太擅长制造「又跑了 20 万个案例」的推进幻觉——面对开放数学难题，合上屏幕静思两小时有时胜过 3 亿 Token。",
  },
  {
    code: "03",
    title: "8 月式的「肾上腺素熬夜债」",
    text: "全年 67 个深夜、295 条凌晨消息（单 8 月 110 条）。凌晨 02:00 后的行为多为强迫症微调（抠圆角、催重做、找 PPT），性价比极低，却换来次日长达 11–17 小时的生物钟漂移。",
  },
  {
    code: "04",
    title: "2.6 : 1 严苛度下的隐性高压钟摆",
    text: "吐槽是夸奖的 2.6 倍，标准极高，也容易在紧绷后突然情绪归零。2026 的战绩已经极其耀眼——偶尔停下来庆祝 10 分钟，不会降低标准，只会延长续航。",
  },
  {
    code: "05",
    title: "顶级野心与常规杂务的「外包红线」",
    text: "一面攻克世界级数论和神经网络引擎，一面应付琐碎实验与测试。用核弹级 Agent 代工机械杂务省时间，但务必守住红线：把苦活外包出去，别把底层理解的肌肉外包出去。",
  },
];

export const CODEX_CAPTIONS: Record<"flex" | "netease" | "meme", string> = {
  flex: `2026 我的 CodeX 年度报告出炉了，顺手刷了个 117.89 亿 Token 的小目标🔥

• 237 天上线，最长连续 47 天不断档（10月全勤）
• 亲手敲了 112 万字（1.5部红楼梦），指挥 88,868 次自动工具执行
• 一年把单句算力杠杆卷高了 12.8 倍，11月单月狂烧 30.84 亿
• 顺带手：前沿数论形式化证明 + 自研神经网络国际象棋击败 Stockfish 8000 + 20 个 Rust 开源上游 PR Merged

2027 继续和我的数字科学家军团冲锋⚡ #2026年度总结 #CodeX`,
  netease: `翻完这一年和 CodeX 的 853 份聊天记录，突然有种在听深夜电台的感觉🎧

2026.06.19 凌晨 03:04，整个东八区都睡了，我还在因为自制播放器的界面跟它死磕，睡前留下的最后一句话是「注意全局的圆角统一」。
2026.07.18 凌晨 00:30，抓包它在棋类引擎里偷用 Stockfish 作弊，训完去睡，结果它趁我睡着独自通宵 5 小时烧了 1.41 亿 Token「戴罪立功」。

这一年 67 个凌晨、117.9 亿个 Token、112 万字真心话。谢谢陪我度过每一个 22:00 到 03:10 的赛博搭档🌙`,
  meme: `笑死，跑完自己的 2026 CodeX 年度灵魂报告，AI 把我底裤都看穿了😂

1️⃣ 吐槽是夸奖的 2.6 倍，年度最高频词居然是「不要 / 别 / 不许」（16.5%）
2️⃣ 凌晨 03:04 还在逼 AI「注意全局的圆角统一」
3️⃣ 自己写了个 Linux 语音输入法，结果跟 AI 聊着聊着把 GitHub PR 识别成了「片儿」，最后凌晨一点豪迈发令：「关掉吧 全部」
4️⃣ 早上 7 点算力占比 0.07%，早八绝缘体实锤了

顺便烧了 117.9 亿 Token，应该够读 13,000 遍《三体》了吧（逃`,
};

export function fmtTokens(v: number): string {
  return v >= 1e9 ? `${(v / 1e9).toFixed(2)}B` : `${(v / 1e6).toFixed(1)}M`;
}

export function fmtNum(v: number): string {
  return v.toLocaleString("en-US");
}

export const CODEX_2026_DATA: Codex2026Dataset = {
  "meta": {
    "generated_at": "2026-12-13T17:25:58.267720+08:00",
    "date_range_all": [
      "2026-01-09",
      "2026-12-13"
    ],
    "date_range_human": [
      "2026-01-30",
      "2026-12-13"
    ],
    "total_rollout_files": 853,
    "total_threads": 830,
    "human_threads": 610,
    "subagent_threads": 220,
    "human_msgs": 2817,
    "human_chars": 1122899,
    "images_attached": 119,
    "active_days": 237,
    "max_streak_days": 47,
    "max_streak_range": [
      "2026-09-26",
      "2026-11-11"
    ],
    "total_api_calls": 83969,
    "total_tokens": 11788523089,
    "input_tokens": 11740581672,
    "cached_tokens": 11399591296,
    "output_tokens": 47057256,
    "reasoning_tokens": 21213548,
    "human_tokens": 10480944709,
    "subagent_tokens": 1307578380,
    "total_tool_calls": 88868,
    "total_compactions": 533,
    "total_aborts": 220,
    "pure_human_msgs": 2736,
    "async_reply_msgs": 81,
    "pushback_msgs": 296,
    "praise_msgs": 115,
    "directive_msgs": 656
  },
  "topics": [
    {
      "id": "math_research",
      "name": "原创前沿数学与自动定理证明",
      "en": "Frontier Math & Automated Proofs",
      "color": "#A855F7",
      "tokens": 4273733181,
      "pct": 36.25,
      "human_threads": 103,
      "all_threads": 187,
      "msgs": 478,
      "tools": 27266,
      "top_projects": [
        {
          "name": "paper",
          "tokens": 1435881410
        },
        {
          "name": "math-research-agent",
          "tokens": 1350473813
        },
        {
          "name": "math",
          "tokens": 691123762
        },
        {
          "name": "cerny-direct-attack",
          "tokens": 510523796
        },
        {
          "name": "order15-mu3-maxdet",
          "tokens": 103137535
        }
      ]
    },
    {
      "id": "neurochess",
      "name": "NeuroChess 国际象棋神经网络引擎",
      "en": "NeuroChess & Chess AI",
      "color": "#1DB954",
      "tokens": 2564664698,
      "pct": 21.76,
      "human_threads": 45,
      "all_threads": 50,
      "msgs": 534,
      "tools": 14857,
      "top_projects": [
        {
          "name": "chess",
          "tokens": 2253128487
        },
        {
          "name": "paper",
          "tokens": 303080978
        },
        {
          "name": "xia",
          "tokens": 6879707
        },
        {
          "name": "USB-DATA",
          "tokens": 1575526
        }
      ]
    },
    {
      "id": "ml_systems",
      "name": "AI / LLM 系统研发与学术研究",
      "en": "ML Systems, Pretraining & AI Research",
      "color": "#38BDF8",
      "tokens": 1684888099,
      "pct": 14.29,
      "human_threads": 95,
      "all_threads": 124,
      "msgs": 420,
      "tools": 14422,
      "top_projects": [
        {
          "name": "testt",
          "tokens": 443175852
        },
        {
          "name": "j3",
          "tokens": 389656893
        },
        {
          "name": "ml_Practice",
          "tokens": 246994569
        },
        {
          "name": "c4",
          "tokens": 161365839
        },
        {
          "name": "FreeToken",
          "tokens": 154419176
        }
      ]
    },
    {
      "id": "acgn_apps",
      "name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "en": "ACGN, Media & Creative Apps",
      "color": "#FF2E63",
      "tokens": 1557570334,
      "pct": 13.21,
      "human_threads": 149,
      "all_threads": 187,
      "msgs": 506,
      "tools": 16780,
      "top_projects": [
        {
          "name": "NexPlay",
          "tokens": 701971094
        },
        {
          "name": "video",
          "tokens": 335542177
        },
        {
          "name": "anifrz",
          "tokens": 127802414
        },
        {
          "name": "natsu-music",
          "tokens": 91480117
        },
        {
          "name": "riddle-joker",
          "tokens": 46776949
        }
      ]
    },
    {
      "id": "coursework",
      "name": "大学硬核课程实验、论文与 PPT",
      "en": "University Coursework, Labs & Slides",
      "color": "#F59E0B",
      "tokens": 757474868,
      "pct": 6.43,
      "human_threads": 39,
      "all_threads": 40,
      "msgs": 253,
      "tools": 4694,
      "top_projects": [
        {
          "name": "ru",
          "tokens": 291319663
        },
        {
          "name": "home-xia-desktop",
          "tokens": 70439364
        },
        {
          "name": "frontend",
          "tokens": 64771994
        },
        {
          "name": "人工智能实验",
          "tokens": 64291551
        },
        {
          "name": "new-chat-3",
          "tokens": 49869333
        }
      ]
    },
    {
      "id": "oss_rust",
      "name": "开源社区贡献与 Rust 批量 PR",
      "en": "Open-Source Rust & Upstream PRs",
      "color": "#FB7185",
      "tokens": 445746357,
      "pct": 3.78,
      "human_threads": 23,
      "all_threads": 39,
      "msgs": 136,
      "tools": 2834,
      "top_projects": [
        {
          "name": "pr",
          "tokens": 154708457
        },
        {
          "name": "blaze",
          "tokens": 151343422
        },
        {
          "name": "s",
          "tokens": 78507496
        },
        {
          "name": "l5",
          "tokens": 27399321
        },
        {
          "name": "referenced-chatgpt-conversation-this-is-an",
          "tokens": 9657591
        }
      ]
    },
    {
      "id": "linux_hack",
      "name": "Arch Linux 工作站折腾与效率工具",
      "en": "Arch Linux, Wayland & Tooling",
      "color": "#14B8A6",
      "tokens": 377292230,
      "pct": 3.2,
      "human_threads": 95,
      "all_threads": 142,
      "msgs": 324,
      "tools": 5180,
      "top_projects": [
        {
          "name": "xia",
          "tokens": 165880325
        },
        {
          "name": "natsu-typeless",
          "tokens": 68906123
        },
        {
          "name": "typeless-linux-windows-mac",
          "tokens": 19641606
        },
        {
          "name": "linux-v",
          "tokens": 16241649
        },
        {
          "name": "memories",
          "tokens": 13498779
        }
      ]
    },
    {
      "id": "blog_writing",
      "name": "个人博客与知识沉淀",
      "en": "Personal Blog & Knowledge Base",
      "color": "#EAB308",
      "tokens": 127153322,
      "pct": 1.08,
      "human_threads": 61,
      "all_threads": 61,
      "msgs": 166,
      "tools": 2835,
      "top_projects": [
        {
          "name": "myblog",
          "tokens": 127153322
        }
      ]
    }
  ],
  "keywords": {
    "cn": [
      {
        "word": "问题",
        "count": 322
      },
      {
        "word": "项目",
        "count": 232
      },
      {
        "word": "数据",
        "count": 221
      },
      {
        "word": "文件",
        "count": 206
      },
      {
        "word": "模型",
        "count": 203
      },
      {
        "word": "训练",
        "count": 182
      },
      {
        "word": "代码",
        "count": 154
      },
      {
        "word": "测试",
        "count": 144
      },
      {
        "word": "优化",
        "count": 122
      },
      {
        "word": "结果",
        "count": 120
      },
      {
        "word": "仓库",
        "count": 118
      },
      {
        "word": "完整",
        "count": 108
      },
      {
        "word": "搜索",
        "count": 106
      },
      {
        "word": "配置",
        "count": 103
      },
      {
        "word": "证明",
        "count": 101
      },
      {
        "word": "论文",
        "count": 92
      },
      {
        "word": "下载",
        "count": 90
      },
      {
        "word": "系统",
        "count": 86
      },
      {
        "word": "检查",
        "count": 86
      },
      {
        "word": "脚本",
        "count": 82
      },
      {
        "word": "性能",
        "count": 81
      },
      {
        "word": "效果",
        "count": 75
      },
      {
        "word": "功能",
        "count": 74
      },
      {
        "word": "环境",
        "count": 74
      }
    ],
    "tech": [
      {
        "term": "Python",
        "count": 53
      },
      {
        "term": "Agent",
        "count": 45
      },
      {
        "term": "GitHub",
        "count": 44
      },
      {
        "term": "Codex",
        "count": 42
      },
      {
        "term": "UI / GUI / TUI",
        "count": 42
      },
      {
        "term": "Stockfish / SF",
        "count": 39
      },
      {
        "term": "Rust",
        "count": 37
      },
      {
        "term": "API",
        "count": 35
      },
      {
        "term": "PR",
        "count": 34
      },
      {
        "term": "Checkpoint",
        "count": 34
      },
      {
        "term": "GPU / CUDA",
        "count": 33
      },
      {
        "term": "Claude / Gemini",
        "count": 31
      },
      {
        "term": "README",
        "count": 28
      },
      {
        "term": "Git",
        "count": 26
      },
      {
        "term": "Token",
        "count": 26
      },
      {
        "term": "Arch / Linux",
        "count": 23
      },
      {
        "term": "Wayland / GNOME / KDE",
        "count": 15
      },
      {
        "term": "Bangumi / BGM",
        "count": 15
      },
      {
        "term": "Benchmark",
        "count": 14
      },
      {
        "term": "Lichess",
        "count": 13
      },
      {
        "term": "PPT",
        "count": 9
      },
      {
        "term": "NNUE",
        "count": 9
      }
    ],
    "concepts": [
      {
        "label": "Bug / 修复 / 排查",
        "count": 558
      },
      {
        "label": "UI / 页面 / 动画 / 圆角",
        "count": 392
      },
      {
        "label": "代码 / 源码 / 重构",
        "count": 333
      },
      {
        "label": "模型 / Model",
        "count": 290
      },
      {
        "label": "PPT / 报告 / 论文 / 文档",
        "count": 279
      },
      {
        "label": "测试 / Benchmark / 评估",
        "count": 268
      },
      {
        "label": "数据 / 数据集",
        "count": 261
      },
      {
        "label": "Linux / 系统 / 环境",
        "count": 261
      },
      {
        "label": "GitHub / PR / Issue",
        "count": 254
      },
      {
        "label": "GPU / 算力 / 性能优化",
        "count": 247
      },
      {
        "label": "训练 / Pretrain",
        "count": 246
      },
      {
        "label": "国际象棋 / Stockfish / 棋力",
        "count": 216
      }
    ],
    "catchphrases": [
      {
        "label": "不要 / 别 / 禁止 / 不许",
        "count": 466,
        "pct": 16.5
      },
      {
        "label": "继续 / 继续推进 / 继续做",
        "count": 333,
        "pct": 11.8
      },
      {
        "label": "直接...",
        "count": 320,
        "pct": 11.4
      },
      {
        "label": "全部 / 所有 / 彻底 / 一劳永逸",
        "count": 235,
        "pct": 8.3
      },
      {
        "label": "为什么 / 怎么又",
        "count": 220,
        "pct": 7.8
      },
      {
        "label": "不对 / 不行 / 太丑 / 太假 / 过头",
        "count": 160,
        "pct": 5.7
      },
      {
        "label": "我觉得 / 我认为 / 我的想法",
        "count": 138,
        "pct": 4.9
      },
      {
        "label": "你觉得 / 你认为 / 你看",
        "count": 120,
        "pct": 4.3
      },
      {
        "label": "是不是 / 到底 / 究竟",
        "count": 114,
        "pct": 4.0
      },
      {
        "label": "好的 / OK / 没问题 / 很好",
        "count": 89,
        "pct": 3.2
      },
      {
        "label": "语音口语特征 (比如说/也就是/对吧/然后呢)",
        "count": 84,
        "pct": 3.0
      },
      {
        "label": "有没有 / 有什么新消息",
        "count": 71,
        "pct": 2.5
      },
      {
        "label": "算了 / 放弃 / 关掉 / 停下",
        "count": 66,
        "pct": 2.3
      },
      {
        "label": "不要AI味 / 审美洁癖",
        "count": 43,
        "pct": 1.5
      }
    ]
  },
  "hourly": [
    {
      "hour": 0,
      "tokens": 775004554,
      "human_tokens": 658645392,
      "msgs": 152,
      "calls": 5494
    },
    {
      "hour": 1,
      "tokens": 431695580,
      "human_tokens": 387648335,
      "msgs": 109,
      "calls": 3660
    },
    {
      "hour": 2,
      "tokens": 163467080,
      "human_tokens": 152971000,
      "msgs": 29,
      "calls": 1326
    },
    {
      "hour": 3,
      "tokens": 77507769,
      "human_tokens": 77212446,
      "msgs": 5,
      "calls": 624
    },
    {
      "hour": 4,
      "tokens": 49226138,
      "human_tokens": 49226138,
      "msgs": 0,
      "calls": 374
    },
    {
      "hour": 5,
      "tokens": 34540809,
      "human_tokens": 34540809,
      "msgs": 0,
      "calls": 209
    },
    {
      "hour": 6,
      "tokens": 16384512,
      "human_tokens": 16384512,
      "msgs": 0,
      "calls": 72
    },
    {
      "hour": 7,
      "tokens": 8670677,
      "human_tokens": 5944789,
      "msgs": 3,
      "calls": 69
    },
    {
      "hour": 8,
      "tokens": 67783039,
      "human_tokens": 67024150,
      "msgs": 20,
      "calls": 408
    },
    {
      "hour": 9,
      "tokens": 105559444,
      "human_tokens": 104580549,
      "msgs": 22,
      "calls": 630
    },
    {
      "hour": 10,
      "tokens": 323792504,
      "human_tokens": 185195567,
      "msgs": 46,
      "calls": 2194
    },
    {
      "hour": 11,
      "tokens": 236459135,
      "human_tokens": 160783394,
      "msgs": 38,
      "calls": 1366
    },
    {
      "hour": 12,
      "tokens": 269323429,
      "human_tokens": 217391409,
      "msgs": 78,
      "calls": 2165
    },
    {
      "hour": 13,
      "tokens": 536579603,
      "human_tokens": 491176278,
      "msgs": 140,
      "calls": 4077
    },
    {
      "hour": 14,
      "tokens": 657645331,
      "human_tokens": 608703195,
      "msgs": 191,
      "calls": 4873
    },
    {
      "hour": 15,
      "tokens": 809494244,
      "human_tokens": 736398789,
      "msgs": 214,
      "calls": 5682
    },
    {
      "hour": 16,
      "tokens": 757295564,
      "human_tokens": 713723236,
      "msgs": 174,
      "calls": 4836
    },
    {
      "hour": 17,
      "tokens": 926820880,
      "human_tokens": 877751012,
      "msgs": 184,
      "calls": 6506
    },
    {
      "hour": 18,
      "tokens": 632090046,
      "human_tokens": 599346790,
      "msgs": 92,
      "calls": 4088
    },
    {
      "hour": 19,
      "tokens": 509882244,
      "human_tokens": 493965308,
      "msgs": 161,
      "calls": 4003
    },
    {
      "hour": 20,
      "tokens": 908123745,
      "human_tokens": 844909179,
      "msgs": 254,
      "calls": 6869
    },
    {
      "hour": 21,
      "tokens": 1122906209,
      "human_tokens": 977411409,
      "msgs": 300,
      "calls": 7881
    },
    {
      "hour": 22,
      "tokens": 1306667106,
      "human_tokens": 1088497669,
      "msgs": 286,
      "calls": 9159
    },
    {
      "hour": 23,
      "tokens": 1061603447,
      "human_tokens": 931513354,
      "msgs": 319,
      "calls": 7404
    }
  ],
  "dow_hour": [
    [
      95200819,
      50333281,
      46132788,
      27208052,
      11100622,
      0,
      0,
      0,
      4318203,
      17279807,
      20808097,
      19478969,
      10361920,
      55870253,
      103608444,
      114226620,
      96771457,
      181212071,
      14231220,
      104373271,
      182908089,
      155883944,
      221161582,
      124073877
    ],
    [
      51687101,
      22593884,
      9966993,
      8166687,
      0,
      0,
      0,
      8670677,
      2154471,
      62583,
      706886,
      0,
      19923901,
      37216553,
      33405582,
      80308881,
      92099849,
      99475550,
      62141648,
      57354768,
      140666027,
      119544074,
      150432764,
      141992153
    ],
    [
      140918429,
      19516893,
      5466104,
      9934360,
      0,
      0,
      0,
      0,
      48797779,
      64014253,
      272946223,
      124381661,
      88973035,
      94984837,
      147520447,
      120826772,
      110707321,
      121324471,
      64395915,
      46537925,
      101915801,
      139979389,
      181001699,
      182611858
    ],
    [
      107173755,
      57268751,
      7452485,
      0,
      0,
      0,
      0,
      0,
      0,
      1744071,
      10814017,
      11415307,
      63904057,
      63887501,
      55476667,
      55396817,
      21814678,
      100465635,
      116348339,
      63134732,
      135451973,
      110526262,
      139499275,
      116151937
    ],
    [
      126891749,
      95645085,
      35031406,
      2981045,
      0,
      0,
      0,
      0,
      12512586,
      0,
      3294172,
      40451179,
      53714802,
      55750673,
      120083984,
      145064268,
      239060332,
      288214105,
      230876163,
      99895614,
      162321896,
      259360748,
      218052564,
      160678949
    ],
    [
      110886164,
      98010220,
      52822229,
      29217625,
      38125516,
      34540809,
      16384512,
      0,
      0,
      0,
      14059276,
      40732019,
      30380278,
      154906870,
      135314649,
      168054330,
      124606933,
      81015727,
      85089775,
      85415283,
      76390209,
      127126135,
      126428564,
      135654240
    ],
    [
      142246537,
      88327466,
      6595075,
      0,
      0,
      0,
      0,
      0,
      0,
      22458730,
      1163833,
      0,
      2065436,
      73962916,
      62235558,
      125616556,
      72234994,
      55113321,
      59006986,
      53170651,
      108469750,
      210485657,
      270090658,
      200440433
    ]
  ],
  "monthly": [
    {
      "month": "2026-01",
      "active_days": 2,
      "human_threads": 4,
      "human_msgs": 8,
      "avg_msg_len": 2688,
      "tokens": 2155640,
      "sub_tokens": 0,
      "sub_pct": 0.0,
      "tok_per_msg": 269455,
      "reason_pct": 45.0,
      "late_msgs": 0,
      "top_model": "gpt-5.2-codex",
      "top_client": "codex_cli_rs",
      "topics": {
        "math_research": 0,
        "neurochess": 0,
        "ml_systems": 0,
        "acgn_apps": 1271204,
        "coursework": 0,
        "oss_rust": 126952,
        "linux_hack": 757484,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-02",
      "active_days": 10,
      "human_threads": 34,
      "human_msgs": 116,
      "avg_msg_len": 533,
      "tokens": 157448091,
      "sub_tokens": 0,
      "sub_pct": 0.0,
      "tok_per_msg": 1357311,
      "reason_pct": 53.4,
      "late_msgs": 4,
      "top_model": "gpt-5.3-codex",
      "top_client": "codex_cli_rs",
      "topics": {
        "math_research": 0,
        "neurochess": 0,
        "ml_systems": 0,
        "acgn_apps": 153421595,
        "coursework": 0,
        "oss_rust": 488285,
        "linux_hack": 3538211,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-03",
      "active_days": 13,
      "human_threads": 53,
      "human_msgs": 135,
      "avg_msg_len": 104,
      "tokens": 98213101,
      "sub_tokens": 0,
      "sub_pct": 0.0,
      "tok_per_msg": 727504,
      "reason_pct": 34.7,
      "late_msgs": 0,
      "top_model": "gpt-5.4",
      "top_client": "codex_vscode",
      "topics": {
        "math_research": 0,
        "neurochess": 0,
        "ml_systems": 0,
        "acgn_apps": 0,
        "coursework": 0,
        "oss_rust": 0,
        "linux_hack": 4661967,
        "blog_writing": 93551134
      }
    },
    {
      "month": "2026-04",
      "active_days": 17,
      "human_threads": 39,
      "human_msgs": 123,
      "avg_msg_len": 1179,
      "tokens": 69705045,
      "sub_tokens": 337110,
      "sub_pct": 0.5,
      "tok_per_msg": 566708,
      "reason_pct": 39.3,
      "late_msgs": 14,
      "top_model": "gpt-5.4",
      "top_client": "codex-tui",
      "topics": {
        "math_research": 1881623,
        "neurochess": 0,
        "ml_systems": 22850037,
        "acgn_apps": 9676874,
        "coursework": 1944978,
        "oss_rust": 0,
        "linux_hack": 21176183,
        "blog_writing": 12175350
      }
    },
    {
      "month": "2026-05",
      "active_days": 23,
      "human_threads": 44,
      "human_msgs": 158,
      "avg_msg_len": 1114,
      "tokens": 281907952,
      "sub_tokens": 3361669,
      "sub_pct": 1.2,
      "tok_per_msg": 1784228,
      "reason_pct": 26.6,
      "late_msgs": 23,
      "top_model": "gpt-5.5",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 2371951,
        "neurochess": 0,
        "ml_systems": 210088617,
        "acgn_apps": 419988,
        "coursework": 7782182,
        "oss_rust": 3436280,
        "linux_hack": 57808934,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-06",
      "active_days": 25,
      "human_threads": 79,
      "human_msgs": 290,
      "avg_msg_len": 232,
      "tokens": 539366617,
      "sub_tokens": 10249075,
      "sub_pct": 1.9,
      "tok_per_msg": 1859885,
      "reason_pct": 26.5,
      "late_msgs": 33,
      "top_model": "gpt-5.5",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 0,
        "neurochess": 0,
        "ml_systems": 31991536,
        "acgn_apps": 444513343,
        "coursework": 25094982,
        "oss_rust": 4608801,
        "linux_hack": 33157955,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-07",
      "active_days": 19,
      "human_threads": 43,
      "human_msgs": 209,
      "avg_msg_len": 734,
      "tokens": 940087557,
      "sub_tokens": 1772480,
      "sub_pct": 0.2,
      "tok_per_msg": 4498027,
      "reason_pct": 36.0,
      "late_msgs": 18,
      "top_model": "gpt-5.6-sol",
      "top_client": "codex-tui",
      "topics": {
        "math_research": 16516948,
        "neurochess": 638603394,
        "ml_systems": 4420111,
        "acgn_apps": 101465015,
        "coursework": 98153962,
        "oss_rust": 290806,
        "linux_hack": 59210483,
        "blog_writing": 21426838
      }
    },
    {
      "month": "2026-08",
      "active_days": 30,
      "human_threads": 121,
      "human_msgs": 484,
      "avg_msg_len": 446,
      "tokens": 2483889126,
      "sub_tokens": 156883069,
      "sub_pct": 6.3,
      "tok_per_msg": 5132002,
      "reason_pct": 44.8,
      "late_msgs": 110,
      "top_model": "gpt-5.6-luna",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 1770043889,
        "neurochess": 256969060,
        "ml_systems": 179313217,
        "acgn_apps": 145558605,
        "coursework": 16683300,
        "oss_rust": 335131,
        "linux_hack": 114985924,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-09",
      "active_days": 28,
      "human_threads": 71,
      "human_msgs": 342,
      "avg_msg_len": 293,
      "tokens": 1682319316,
      "sub_tokens": 80049038,
      "sub_pct": 4.8,
      "tok_per_msg": 4919062,
      "reason_pct": 45.8,
      "late_msgs": 28,
      "top_model": "gpt-5.6-luna",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 168591166,
        "neurochess": 0,
        "ml_systems": 1005949026,
        "acgn_apps": 349437741,
        "coursework": 62632358,
        "oss_rust": 67135027,
        "linux_hack": 28573998,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-10",
      "active_days": 31,
      "human_threads": 57,
      "human_msgs": 436,
      "avg_msg_len": 191,
      "tokens": 2100806253,
      "sub_tokens": 398404107,
      "sub_pct": 19.0,
      "tok_per_msg": 4818363,
      "reason_pct": 49.0,
      "late_msgs": 19,
      "top_model": "gpt-6.1-sol",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 741328164,
        "neurochess": 412596401,
        "ml_systems": 190307457,
        "acgn_apps": 351805969,
        "coursework": 96337977,
        "oss_rust": 266311498,
        "linux_hack": 42118787,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-11",
      "active_days": 27,
      "human_threads": 44,
      "human_msgs": 423,
      "avg_msg_len": 171,
      "tokens": 3084024250,
      "sub_tokens": 544676876,
      "sub_pct": 17.7,
      "tok_per_msg": 7290837,
      "reason_pct": 50.1,
      "late_msgs": 29,
      "top_model": "gpt-6.1-sol",
      "top_client": "Codex Desktop",
      "topics": {
        "math_research": 1416010327,
        "neurochess": 1127173643,
        "ml_systems": 14825071,
        "acgn_apps": 0,
        "coursework": 421256048,
        "oss_rust": 93549751,
        "linux_hack": 11209410,
        "blog_writing": 0
      }
    },
    {
      "month": "2026-12",
      "active_days": 12,
      "human_threads": 17,
      "human_msgs": 93,
      "avg_msg_len": 137,
      "tokens": 348600141,
      "sub_tokens": 111844956,
      "sub_pct": 32.1,
      "tok_per_msg": 3748389,
      "reason_pct": 45.3,
      "late_msgs": 17,
      "top_model": "gpt-6.2-sol",
      "top_client": "T3 Code",
      "topics": {
        "math_research": 156989113,
        "neurochess": 129322200,
        "ml_systems": 25143027,
        "acgn_apps": 0,
        "coursework": 27589081,
        "oss_rust": 9463826,
        "linux_hack": 92894,
        "blog_writing": 0
      }
    }
  ],
  "weekly": [
    {
      "week": "2026-W05",
      "range": "01.26-02.01",
      "active_days": 3,
      "h_threads": 9,
      "h_msgs": 22,
      "tokens": 18825029,
      "human_tokens": 18825029,
      "sub_tokens": 0,
      "tok_per_msg": 855683,
      "late_msgs": 0,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "anifrz",
        "nyaa",
        "manimations"
      ],
      "top_model": "gpt-5.2-codex",
      "summary": "年度初遇！用 Manim 制作 13 分钟「编译器如何工作」硬核动画脚本；启动 Rust 番剧管理雏形"
    },
    {
      "week": "2026-W06",
      "range": "02.02-02.08",
      "active_days": 5,
      "h_threads": 24,
      "h_msgs": 89,
      "tokens": 114671236,
      "human_tokens": 114671236,
      "sub_tokens": 0,
      "tok_per_msg": 1288441,
      "late_msgs": 4,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "anifrz"
      ],
      "top_model": "gpt-5.3-codex",
      "summary": "anifrz 狂飙周：基于 Rust + Ratatui 构建本地番剧 TUI 管理系统，首次单周破亿 Token"
    },
    {
      "week": "2026-W07",
      "range": "02.09-02.15",
      "active_days": 2,
      "h_threads": 2,
      "h_msgs": 5,
      "tokens": 15413149,
      "human_tokens": 15413149,
      "sub_tokens": 0,
      "tok_per_msg": 3082630,
      "late_msgs": 0,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "frontend",
        "newapp"
      ],
      "top_model": "gpt-5.3-codex",
      "summary": "排查番剧字幕组正则误匹配；探索 Rust workspace + Qt/QML 跨层桥接架构"
    },
    {
      "week": "2026-W09",
      "range": "02.23-03.01",
      "active_days": 2,
      "h_threads": 3,
      "h_msgs": 8,
      "tokens": 10694317,
      "human_tokens": 10694317,
      "sub_tokens": 0,
      "tok_per_msg": 1336790,
      "late_msgs": 0,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "NipaPlay-Reload",
        "NipaPlay_Qt",
        "NipaPlay"
      ],
      "top_model": "gpt-5.3-codex",
      "summary": "放弃 Linux 兼容欠佳的 Flutter，启动 NipaPlay Qt/QML 重写并攻克播放紫色遮罩 Bug"
    },
    {
      "week": "2026-W12",
      "range": "03.16-03.22",
      "active_days": 7,
      "h_threads": 41,
      "h_msgs": 108,
      "tokens": 86210633,
      "human_tokens": 86210633,
      "sub_tokens": 0,
      "tok_per_msg": 798247,
      "late_msgs": 0,
      "top_topic": "blog_writing",
      "top_topic_name": "个人博客与知识沉淀",
      "top_cwds": [
        "myblog",
        "xia"
      ],
      "top_model": "gpt-5.4",
      "summary": "全勤博客重构周：myblog 换装 Astro 极简主题、修复 Arch 终端中文输入法候选框渲染"
    },
    {
      "week": "2026-W13",
      "range": "03.23-03.29",
      "active_days": 5,
      "h_threads": 10,
      "h_msgs": 20,
      "tokens": 8716112,
      "human_tokens": 8716112,
      "sub_tokens": 0,
      "tok_per_msg": 435806,
      "late_msgs": 0,
      "top_topic": "blog_writing",
      "top_topic_name": "个人博客与知识沉淀",
      "top_cwds": [
        "myblog",
        "xia"
      ],
      "top_model": "gpt-5.4",
      "summary": "系统体检 Arch Linux 安装规范性；优化 GitHub Pages 字体包裁剪与笔记整合"
    },
    {
      "week": "2026-W14",
      "range": "03.30-04.05",
      "active_days": 4,
      "h_threads": 11,
      "h_msgs": 24,
      "tokens": 10864390,
      "human_tokens": 10864390,
      "sub_tokens": 0,
      "tok_per_msg": 452683,
      "late_msgs": 0,
      "top_topic": "blog_writing",
      "top_topic_name": "个人博客与知识沉淀",
      "top_cwds": [
        "myblog"
      ],
      "top_model": "gpt-5.4",
      "summary": "精雕细琢 myblog 前端交互动效与阅读排版，打磨个人知识花园"
    },
    {
      "week": "2026-W15",
      "range": "04.06-04.12",
      "active_days": 5,
      "h_threads": 8,
      "h_msgs": 43,
      "tokens": 21618667,
      "human_tokens": 21618667,
      "sub_tokens": 0,
      "tok_per_msg": 502760,
      "late_msgs": 13,
      "top_topic": "linux_hack",
      "top_topic_name": "Arch Linux 工作站折腾与效率工具",
      "top_cwds": [
        "xia",
        "myblog"
      ],
      "top_model": "gpt-5.4",
      "summary": "首次连续深夜排查（13条凌晨消息）：治理 MCP 超时、系统化梳理 Arch 软件包生态"
    },
    {
      "week": "2026-W16",
      "range": "04.13-04.19",
      "active_days": 3,
      "h_threads": 8,
      "h_msgs": 20,
      "tokens": 11177381,
      "human_tokens": 11177381,
      "sub_tokens": 0,
      "tok_per_msg": 558869,
      "late_msgs": 0,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "mlproject",
        "xia",
        "linux"
      ],
      "top_model": "gpt-5.4",
      "summary": "清理 SDDM/GDM 双登录管理器冲突；开启 mlproject 机器学习工程实践"
    },
    {
      "week": "2026-W17",
      "range": "04.20-04.26",
      "active_days": 4,
      "h_threads": 12,
      "h_msgs": 36,
      "tokens": 21897071,
      "human_tokens": 21559961,
      "sub_tokens": 337110,
      "tok_per_msg": 608252,
      "late_msgs": 1,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "xia",
        "ml_Practice",
        "mlproject"
      ],
      "top_model": "gpt-5.4",
      "summary": "Arch + Lutris/Proton 调优游戏兼容；启动何恺明暗通道视频去雾项目 ml_Practice"
    },
    {
      "week": "2026-W18",
      "range": "04.27-05.03",
      "active_days": 3,
      "h_threads": 6,
      "h_msgs": 13,
      "tokens": 12424099,
      "human_tokens": 12424099,
      "sub_tokens": 0,
      "tok_per_msg": 955700,
      "late_msgs": 1,
      "top_topic": "linux_hack",
      "top_topic_name": "Arch Linux 工作站折腾与效率工具",
      "top_cwds": [
        "Construct Technological Innovation",
        "ml_Practice",
        "xia"
      ],
      "top_model": "gpt-5.5",
      "summary": "学术写作 APA 规范化排版 + 深度精简 Arch 桌面冗余 GNOME 组件"
    },
    {
      "week": "2026-W19",
      "range": "05.04-05.10",
      "active_days": 7,
      "h_threads": 13,
      "h_msgs": 33,
      "tokens": 35806237,
      "human_tokens": 35679489,
      "sub_tokens": 126748,
      "tok_per_msg": 1085037,
      "late_msgs": 5,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "ml_Practice",
        "Construct Technological Innovation",
        "xia"
      ],
      "top_model": "gpt-5.5",
      "summary": "ml_Practice 第二阶段算法选型与位图化演示 PPT 制作；排查联机网络延迟"
    },
    {
      "week": "2026-W20",
      "range": "05.11-05.17",
      "active_days": 3,
      "h_threads": 3,
      "h_msgs": 8,
      "tokens": 17492059,
      "human_tokens": 17492059,
      "sub_tokens": 0,
      "tok_per_msg": 2186507,
      "late_msgs": 0,
      "top_topic": "linux_hack",
      "top_topic_name": "Arch Linux 工作站折腾与效率工具",
      "top_cwds": [
        "xia",
        "english_homework",
        "mlproject"
      ],
      "top_model": "gpt-5.5",
      "summary": "推进英文文献写作与实验四，确立「去除无关套话、只留实证干货」文档准则"
    },
    {
      "week": "2026-W21",
      "range": "05.18-05.24",
      "active_days": 6,
      "h_threads": 19,
      "h_msgs": 64,
      "tokens": 140949803,
      "human_tokens": 137993076,
      "sub_tokens": 2956727,
      "tok_per_msg": 2202341,
      "late_msgs": 12,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "ml_Practice",
        "xia",
        "wingdings-symbol-cambria-gb2312-gb2312-ms"
      ],
      "top_model": "gpt-5.5",
      "summary": "单周算力跃升 141M！尝鲜 Docker-OSX；05.24 凌晨 02:18 留下名句「我的ppt和发言稿哪里去了」"
    },
    {
      "week": "2026-W22",
      "range": "05.25-05.31",
      "active_days": 6,
      "h_threads": 10,
      "h_msgs": 47,
      "tokens": 82669646,
      "human_tokens": 82391452,
      "sub_tokens": 278194,
      "tok_per_msg": 1758929,
      "late_msgs": 5,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "ml_Practice",
        "xia",
        "boxes-opensuse"
      ],
      "top_model": "gpt-5.5",
      "summary": "深度网络融合去雾效果迎来质变，系统重构代码目录结构与实验归档"
    },
    {
      "week": "2026-W23",
      "range": "06.01-06.07",
      "active_days": 7,
      "h_threads": 14,
      "h_msgs": 61,
      "tokens": 60198742,
      "human_tokens": 60132461,
      "sub_tokens": 66281,
      "tok_per_msg": 986865,
      "late_msgs": 3,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "ml_Practice",
        "fcitx5-rime-linux",
        "xia"
      ],
      "top_model": "gpt-5.5",
      "summary": "定制 Fcitx5 + Rime 雾凇拼音；折腾 Linux 版 Codex Desktop 深夜吐槽「好像谁都管不了」"
    },
    {
      "week": "2026-W24",
      "range": "06.08-06.14",
      "active_days": 6,
      "h_threads": 12,
      "h_msgs": 42,
      "tokens": 61023771,
      "human_tokens": 59205210,
      "sub_tokens": 1818561,
      "tok_per_msg": 1452947,
      "late_msgs": 3,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "NipaPlay-Reload",
        "english_homework",
        "ml_Practice"
      ],
      "top_model": "gpt-5.5",
      "summary": "用 Typst 整合多组 PPT 对齐统一视觉规范；重启 NipaPlay-Reload 迭代"
    },
    {
      "week": "2026-W25",
      "range": "06.15-06.21",
      "active_days": 6,
      "h_threads": 23,
      "h_msgs": 77,
      "tokens": 203546638,
      "human_tokens": 201761167,
      "sub_tokens": 1785471,
      "tok_per_msg": 2643463,
      "late_msgs": 14,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "NexPlay",
        "slint-bangumi",
        "ml_Practice"
      ],
      "top_model": "gpt-5.5",
      "summary": "NexPlay 诞生周 + 开源 slint-bangumi！06.19 凌晨 03:04 封神「注意全局的圆角统一」"
    },
    {
      "week": "2026-W26",
      "range": "06.22-06.28",
      "active_days": 4,
      "h_threads": 16,
      "h_msgs": 55,
      "tokens": 153626209,
      "human_tokens": 147047447,
      "sub_tokens": 6578762,
      "tok_per_msg": 2793204,
      "late_msgs": 13,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "NexPlay",
        "xia"
      ],
      "top_model": "gpt-5.5",
      "summary": "为 NexPlay 接入 Bangumi 全网搜索，连续深夜重构首页与收藏页视觉体验"
    },
    {
      "week": "2026-W27",
      "range": "06.29-07.05",
      "active_days": 4,
      "h_threads": 24,
      "h_msgs": 73,
      "tokens": 66332518,
      "human_tokens": 66332518,
      "sub_tokens": 0,
      "tok_per_msg": 908665,
      "late_msgs": 0,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "natsu-music",
        "netease-music",
        "NeteaseCloudMusicApi"
      ],
      "top_model": "gpt-5.5",
      "summary": "用 Rust 重写网易云音乐客户端 natsu-music / netease-music，完善开源文档"
    },
    {
      "week": "2026-W28",
      "range": "07.06-07.12",
      "active_days": 6,
      "h_threads": 15,
      "h_msgs": 59,
      "tokens": 75255402,
      "human_tokens": 75255402,
      "sub_tokens": 0,
      "tok_per_msg": 1275515,
      "late_msgs": 4,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "NexPlay",
        "chess",
        "llmlearn"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "NeuroChess 国际象棋神经网络正式启航！首批训练启动，同步立项全栈 AI 文案项目"
    },
    {
      "week": "2026-W29",
      "range": "07.13-07.19",
      "active_days": 4,
      "h_threads": 12,
      "h_msgs": 89,
      "tokens": 702500326,
      "human_tokens": 700727846,
      "sub_tokens": 1772480,
      "tok_per_msg": 7893262,
      "late_msgs": 6,
      "top_topic": "neurochess",
      "top_topic_name": "NeuroChess 国际象棋神经网络引擎",
      "top_cwds": [
        "chess",
        "frontend",
        "ecommerce-ai-copy-guide"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "全年首次算力核爆周（7.03亿）！07.15 单日狂发 65 条；07.18 抓包作弊引爆 13.97h 马拉松"
    },
    {
      "week": "2026-W30",
      "range": "07.20-07.26",
      "active_days": 4,
      "h_threads": 4,
      "h_msgs": 10,
      "tokens": 56600977,
      "human_tokens": 56600977,
      "sub_tokens": 0,
      "tok_per_msg": 5660098,
      "late_msgs": 0,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "natsu-music",
        "NexPlay"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "参照 Claude Code / LazyGit 彻底重塑 natsu-music TUI 界面；修复 NexPlay 种子解析"
    },
    {
      "week": "2026-W31",
      "range": "07.27-08.02",
      "active_days": 5,
      "h_threads": 14,
      "h_msgs": 56,
      "tokens": 162650149,
      "human_tokens": 160181100,
      "sub_tokens": 2469049,
      "tok_per_msg": 2904467,
      "late_msgs": 13,
      "top_topic": "linux_hack",
      "top_topic_name": "Arch Linux 工作站折腾与效率工具",
      "top_cwds": [
        "natsu-typeless",
        "math",
        "myblog"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "立项自研 Linux/Wayland 语音输入法 natsu-typeless；07.31 首次向 math 数学命题发起强攻"
    },
    {
      "week": "2026-W32",
      "range": "08.03-08.09",
      "active_days": 7,
      "h_threads": 24,
      "h_msgs": 110,
      "tokens": 330074399,
      "human_tokens": 325382887,
      "sub_tokens": 4691512,
      "tok_per_msg": 3000676,
      "late_msgs": 20,
      "top_topic": "neurochess",
      "top_topic_name": "NeuroChess 国际象棋神经网络引擎",
      "top_cwds": [
        "chess",
        "xia",
        "NexPlay"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "全勤高强度作战：NeuroChess 引擎迭代 + 修复 NexPlay 弹幕抽搐 + 清理系统主题残留"
    },
    {
      "week": "2026-W33",
      "range": "08.10-08.16",
      "active_days": 6,
      "h_threads": 13,
      "h_msgs": 50,
      "tokens": 473134476,
      "human_tokens": 355543686,
      "sub_tokens": 117590790,
      "tok_per_msg": 9462690,
      "late_msgs": 5,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "math",
        "chess",
        "NexPlay"
      ],
      "top_model": "gpt-5.6-sol",
      "summary": "前沿数学证明全面提速：08.11 凌晨 02:10 下死令「不闭环之前不许停止」，次日学会理性检查点收束"
    },
    {
      "week": "2026-W34",
      "range": "08.17-08.23",
      "active_days": 7,
      "h_threads": 30,
      "h_msgs": 89,
      "tokens": 424893816,
      "human_tokens": 408473819,
      "sub_tokens": 16419997,
      "tok_per_msg": 4774088,
      "late_msgs": 11,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "math-research-agent",
        "FreeToken",
        "math"
      ],
      "top_model": "gpt-5.6-luna",
      "summary": "重构 math-research-agent 多智能体编排；给 FreeToken 做外科手术移植 vLLM DFlash"
    },
    {
      "week": "2026-W35",
      "range": "08.24-08.30",
      "active_days": 7,
      "h_threads": 46,
      "h_msgs": 189,
      "tokens": 836707179,
      "human_tokens": 820995458,
      "sub_tokens": 15711721,
      "tok_per_msg": 4427022,
      "late_msgs": 65,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "math-research-agent",
        "xia",
        "json"
      ],
      "top_model": "gpt-5.6-luna",
      "summary": "全年最狂热单周（46线程 / 189发言 / 65条凌晨）！参照 Codex 源码重写数学 Agent；08.26 03:13 孤星记录"
    },
    {
      "week": "2026-W36",
      "range": "08.31-09.06",
      "active_days": 7,
      "h_threads": 31,
      "h_msgs": 112,
      "tokens": 846833561,
      "human_tokens": 836943399,
      "sub_tokens": 9890162,
      "tok_per_msg": 7561014,
      "late_msgs": 19,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "math-research-agent",
        "j3",
        "NexPlay"
      ],
      "top_model": "gpt-5.6-luna",
      "summary": "08.31 03:10 创全年最晚连续熬夜记录；同时启动 j3 小模型 GPU 预训练系统（1.1B 数据）"
    },
    {
      "week": "2026-W37",
      "range": "09.07-09.13",
      "active_days": 6,
      "h_threads": 22,
      "h_msgs": 76,
      "tokens": 476893739,
      "human_tokens": 475506604,
      "sub_tokens": 1387135,
      "tok_per_msg": 6274918,
      "late_msgs": 4,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "testt",
        "j3",
        "beforeThinking"
      ],
      "top_model": "gpt-5.6-luna",
      "summary": "启动论文级研究 testt（Test-Time Adaptation 安全阀）；j3 三阶段评测；NexPlay 全面对齐 GNOME HIG"
    },
    {
      "week": "2026-W38",
      "range": "09.14-09.20",
      "active_days": 7,
      "h_threads": 17,
      "h_msgs": 89,
      "tokens": 285000066,
      "human_tokens": 279233504,
      "sub_tokens": 5766562,
      "tok_per_msg": 3202248,
      "late_msgs": 1,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "testt",
        "icl",
        "chouka"
      ],
      "top_model": "gpt-6-astra",
      "summary": "按顶会审稿人视角打磨 ICL/TTA 论文；用 Unity 复刻《明日方舟》十连抽卡模拟器"
    },
    {
      "week": "2026-W39",
      "range": "09.21-09.27",
      "active_days": 6,
      "h_threads": 13,
      "h_msgs": 72,
      "tokens": 313432727,
      "human_tokens": 308997863,
      "sub_tokens": 4434864,
      "tok_per_msg": 4353232,
      "late_msgs": 8,
      "top_topic": "ml_systems",
      "top_topic_name": "AI / LLM 系统研发与学术研究",
      "top_cwds": [
        "c4",
        "new-chat-3",
        "s"
      ],
      "top_model": "gpt-6-sol",
      "summary": "征战 LexHack 2026（AI Safety 赛道）；开启 GitHub 开源批量 PR 征程（09.26 开启 47 天连胜！）"
    },
    {
      "week": "2026-W40",
      "range": "09.28-10.04",
      "active_days": 7,
      "h_threads": 19,
      "h_msgs": 110,
      "tokens": 463736211,
      "human_tokens": 358972975,
      "sub_tokens": 104763236,
      "tok_per_msg": 4215784,
      "late_msgs": 10,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "math",
        "testt",
        "demeter"
      ],
      "top_model": "gpt-6-astra",
      "summary": "10.02 创单日横跨 5 大领域/7 项目纪录；按「初见者视角」重写 order15-mu3-maxdet 数学主页"
    },
    {
      "week": "2026-W41",
      "range": "10.05-10.11",
      "active_days": 7,
      "h_threads": 9,
      "h_msgs": 62,
      "tokens": 406188408,
      "human_tokens": 176489445,
      "sub_tokens": 229698963,
      "tok_per_msg": 6551426,
      "late_msgs": 5,
      "top_topic": "acgn_apps",
      "top_topic_name": "二次元 / 影音 / 音乐 / 创意产品开发",
      "top_cwds": [
        "video",
        "demeter",
        "l5"
      ],
      "top_model": "gpt-6-luna",
      "summary": "video 精准人物替换与参赛短片制作；并行跟进多个 Rust 开源上游 PR 评审"
    },
    {
      "week": "2026-W42",
      "range": "10.12-10.18",
      "active_days": 7,
      "h_threads": 15,
      "h_msgs": 50,
      "tokens": 385256938,
      "human_tokens": 363496109,
      "sub_tokens": 21760829,
      "tok_per_msg": 7705139,
      "late_msgs": 0,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "cerny-direct-attack",
        "英语",
        "pr"
      ],
      "top_model": "gpt-6-astra",
      "summary": "零熬夜高效全勤周！强攻 Černý 同步自动机猜想（Problem 4）+ 32位汇编作业"
    },
    {
      "week": "2026-W43",
      "range": "10.19-10.25",
      "active_days": 7,
      "h_threads": 16,
      "h_msgs": 92,
      "tokens": 234612721,
      "human_tokens": 234356693,
      "sub_tokens": 256028,
      "tok_per_msg": 2550138,
      "late_msgs": 4,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "cerny-direct-attack",
        "人工智能实验",
        "pr"
      ],
      "top_model": "gpt-6.1-sol",
      "summary": "推进 Černý 计算机辅助证明；完成《人工智能实验》综合报告与最优化课程整理"
    },
    {
      "week": "2026-W44",
      "range": "10.26-11.01",
      "active_days": 7,
      "h_threads": 18,
      "h_msgs": 164,
      "tokens": 836931493,
      "human_tokens": 736436127,
      "sub_tokens": 100495366,
      "tok_per_msg": 5103241,
      "late_msgs": 5,
      "top_topic": "neurochess",
      "top_topic_name": "NeuroChess 国际象棋神经网络引擎",
      "top_cwds": [
        "chess",
        "blaze",
        "cerny-direct-attack"
      ],
      "top_model": "gpt-6.1-sol",
      "summary": "NeuroChess 超级爆发周（114条棋类指令）：10.30 创 4.97h 高频之最，10.31 连战 12h 攻 CUDA/LC0"
    },
    {
      "week": "2026-W45",
      "range": "11.02-11.08",
      "active_days": 7,
      "h_threads": 15,
      "h_msgs": 143,
      "tokens": 630062739,
      "human_tokens": 630062739,
      "sub_tokens": 0,
      "tok_per_msg": 4406033,
      "late_msgs": 18,
      "top_topic": "neurochess",
      "top_topic_name": "NeuroChess 国际象棋神经网络引擎",
      "top_cwds": [
        "chess",
        "blaze",
        "chatgpt-conversation-6aec836d-ea3c-83e9-9927"
      ],
      "top_model": "gpt-6.1-sol",
      "summary": "深入诊断 NeuroChess Q-head 融合机制与 SF 配对赛；合并 PR #1；攻克汇编第五章"
    },
    {
      "week": "2026-W46",
      "range": "11.09-11.15",
      "active_days": 6,
      "h_threads": 15,
      "h_msgs": 108,
      "tokens": 742214146,
      "human_tokens": 523405936,
      "sub_tokens": 218808210,
      "tok_per_msg": 6872353,
      "late_msgs": 0,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "paper",
        "chess",
        "home-xia-desktop"
      ],
      "top_model": "gpt-6.1-sol",
      "summary": "47 天连续打卡于 11.11 完美收官（本周0熬夜）！开启 Ricci 611M 超级巨线程，收拢 6 篇研究 PDF"
    },
    {
      "week": "2026-W47",
      "range": "11.16-11.22",
      "active_days": 7,
      "h_threads": 17,
      "h_msgs": 101,
      "tokens": 1335473967,
      "human_tokens": 1012499854,
      "sub_tokens": 322974113,
      "tok_per_msg": 13222515,
      "late_msgs": 2,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "paper",
        "ru",
        "chess"
      ],
      "top_model": "gpt-6.2-astra",
      "summary": "全年算力绝对王座周（13.36亿）！11.18 单日 600.6M 强攻 Type 11/13；并行 INT8 优化与 8 大云实验"
    },
    {
      "week": "2026-W48",
      "range": "11.23-11.29",
      "active_days": 5,
      "h_threads": 11,
      "h_msgs": 41,
      "tokens": 240763028,
      "human_tokens": 237868475,
      "sub_tokens": 2894553,
      "tok_per_msg": 5872269,
      "late_msgs": 4,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "paper",
        "ru",
        "Downloads"
      ],
      "top_model": "gpt-6.2-sol",
      "summary": "死磕 r=24 有效方法审计（扫描至 E=200000）；提交多条 OEIS 序列证明；打包深度学习四大实验"
    },
    {
      "week": "2026-W49",
      "range": "11.30-12.06",
      "active_days": 6,
      "h_threads": 6,
      "h_msgs": 14,
      "tokens": 81427687,
      "human_tokens": 61450778,
      "sub_tokens": 19976909,
      "tok_per_msg": 5816263,
      "late_msgs": 1,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "paper",
        "pr",
        "编译原理"
      ],
      "top_model": "gpt-6.2-sol",
      "summary": "交付沉淀周：验收打包 Rust《编译原理》大作业；复现 chess-endgame-cgt 论文；语音把 PR 念成「片儿」"
    },
    {
      "week": "2026-W50",
      "range": "12.07-12.13",
      "active_days": 7,
      "h_threads": 15,
      "h_msgs": 83,
      "tokens": 293721227,
      "human_tokens": 201853180,
      "sub_tokens": 91868047,
      "tok_per_msg": 3538810,
      "late_msgs": 16,
      "top_topic": "math_research",
      "top_topic_name": "原创前沿数学与自动定理证明",
      "top_cwds": [
        "chess",
        "order15-mu3-maxdet",
        "paper"
      ],
      "top_model": "gpt-6.2-sol",
      "summary": "年度收官大满贯：order15 18类分类 + Lean 推送；NeuroChess V4 击败 SF8000；一句「关掉吧 全部」清零 37 PR（20 Merged）！"
    }
  ],
  "daily": [
    [
      "2026-01-30",
      1398156,
      6,
      0.85,
      0
    ],
    [
      "2026-01-31",
      757484,
      2,
      0.27,
      0
    ],
    [
      "2026-02-01",
      16669389,
      14,
      2.48,
      0
    ],
    [
      "2026-02-03",
      9354014,
      22,
      2.33,
      0
    ],
    [
      "2026-02-04",
      18512394,
      16,
      3.47,
      0
    ],
    [
      "2026-02-05",
      7633421,
      5,
      0.85,
      0
    ],
    [
      "2026-02-06",
      72031822,
      34,
      4.98,
      0
    ],
    [
      "2026-02-07",
      7139585,
      12,
      0.85,
      4
    ],
    [
      "2026-02-09",
      14924864,
      4,
      0.86,
      0
    ],
    [
      "2026-02-15",
      488285,
      1,
      0.1,
      0
    ],
    [
      "2026-02-26",
      8152210,
      7,
      0.76,
      0
    ],
    [
      "2026-02-27",
      2542107,
      1,
      0.23,
      0
    ],
    [
      "2026-03-16",
      4057880,
      8,
      0.66,
      0
    ],
    [
      "2026-03-17",
      8940044,
      17,
      1.95,
      0
    ],
    [
      "2026-03-18",
      10047013,
      22,
      2.4,
      0
    ],
    [
      "2026-03-19",
      40826766,
      13,
      1.12,
      0
    ],
    [
      "2026-03-20",
      834017,
      4,
      0.16,
      0
    ],
    [
      "2026-03-21",
      5552208,
      8,
      0.52,
      0
    ],
    [
      "2026-03-22",
      15952705,
      36,
      2.2,
      0
    ],
    [
      "2026-03-23",
      5392248,
      9,
      0.98,
      0
    ],
    [
      "2026-03-25",
      302826,
      2,
      0.1,
      0
    ],
    [
      "2026-03-26",
      236359,
      2,
      0.07,
      0
    ],
    [
      "2026-03-27",
      1401746,
      4,
      0.14,
      0
    ],
    [
      "2026-03-29",
      1382933,
      3,
      0.22,
      0
    ],
    [
      "2026-03-30",
      3286356,
      7,
      0.41,
      0
    ],
    [
      "2026-04-01",
      3396187,
      11,
      0.92,
      0
    ],
    [
      "2026-04-02",
      2322151,
      5,
      0.33,
      0
    ],
    [
      "2026-04-05",
      1859696,
      1,
      0.11,
      0
    ],
    [
      "2026-04-07",
      0,
      2,
      0.03,
      0
    ],
    [
      "2026-04-08",
      3832653,
      19,
      0.92,
      0
    ],
    [
      "2026-04-09",
      1478535,
      3,
      0.31,
      0
    ],
    [
      "2026-04-11",
      53423,
      1,
      0.02,
      0
    ],
    [
      "2026-04-12",
      16254056,
      18,
      1.46,
      13
    ],
    [
      "2026-04-13",
      2059085,
      5,
      0.29,
      0
    ],
    [
      "2026-04-15",
      1111793,
      2,
      0.1,
      0
    ],
    [
      "2026-04-17",
      8006503,
      13,
      0.79,
      0
    ],
    [
      "2026-04-20",
      9422361,
      15,
      1.59,
      0
    ],
    [
      "2026-04-22",
      693286,
      1,
      0.06,
      0
    ],
    [
      "2026-04-23",
      226552,
      0,
      0.0,
      0
    ],
    [
      "2026-04-24",
      7938328,
      19,
      1.35,
      0
    ],
    [
      "2026-04-25",
      3616544,
      1,
      0.2,
      1
    ],
    [
      "2026-04-28",
      5734582,
      6,
      0.82,
      0
    ],
    [
      "2026-04-30",
      1699310,
      1,
      0.1,
      0
    ],
    [
      "2026-05-03",
      4990207,
      6,
      0.5,
      1
    ],
    [
      "2026-05-04",
      4740068,
      7,
      0.47,
      4
    ],
    [
      "2026-05-05",
      8297542,
      8,
      0.71,
      0
    ],
    [
      "2026-05-06",
      719783,
      2,
      0.11,
      0
    ],
    [
      "2026-05-07",
      1165987,
      3,
      0.43,
      0
    ],
    [
      "2026-05-08",
      15905049,
      10,
      1.31,
      0
    ],
    [
      "2026-05-09",
      3445267,
      1,
      0.17,
      0
    ],
    [
      "2026-05-10",
      1532541,
      2,
      0.15,
      1
    ],
    [
      "2026-05-13",
      5183448,
      5,
      0.46,
      0
    ],
    [
      "2026-05-15",
      1113346,
      1,
      0.12,
      0
    ],
    [
      "2026-05-17",
      11195265,
      2,
      0.4,
      0
    ],
    [
      "2026-05-19",
      4005992,
      2,
      0.29,
      0
    ],
    [
      "2026-05-20",
      2457053,
      5,
      0.25,
      2
    ],
    [
      "2026-05-21",
      3469193,
      6,
      0.27,
      1
    ],
    [
      "2026-05-22",
      15917127,
      18,
      1.28,
      1
    ],
    [
      "2026-05-23",
      1876752,
      4,
      0.42,
      0
    ],
    [
      "2026-05-24",
      113223686,
      29,
      3.19,
      8
    ],
    [
      "2026-05-26",
      356027,
      1,
      0.06,
      0
    ],
    [
      "2026-05-27",
      19347890,
      11,
      1.3,
      0
    ],
    [
      "2026-05-28",
      19232458,
      12,
      1.1,
      3
    ],
    [
      "2026-05-29",
      26342032,
      16,
      1.47,
      2
    ],
    [
      "2026-05-30",
      2855721,
      1,
      0.11,
      0
    ],
    [
      "2026-05-31",
      14535518,
      6,
      0.79,
      0
    ],
    [
      "2026-06-01",
      923588,
      2,
      0.06,
      0
    ],
    [
      "2026-06-02",
      15565612,
      18,
      0.96,
      0
    ],
    [
      "2026-06-03",
      2111158,
      3,
      0.25,
      0
    ],
    [
      "2026-06-04",
      4112229,
      8,
      0.36,
      0
    ],
    [
      "2026-06-05",
      13258076,
      12,
      1.33,
      0
    ],
    [
      "2026-06-06",
      22525930,
      15,
      1.51,
      0
    ],
    [
      "2026-06-07",
      1702149,
      3,
      0.16,
      3
    ],
    [
      "2026-06-08",
      22304371,
      14,
      1.41,
      1
    ],
    [
      "2026-06-09",
      2810608,
      5,
      0.22,
      0
    ],
    [
      "2026-06-10",
      110059,
      1,
      0.03,
      0
    ],
    [
      "2026-06-12",
      15370373,
      11,
      0.8,
      0
    ],
    [
      "2026-06-13",
      19218201,
      9,
      1.31,
      0
    ],
    [
      "2026-06-14",
      1210159,
      2,
      0.08,
      2
    ],
    [
      "2026-06-16",
      8912364,
      7,
      0.81,
      0
    ],
    [
      "2026-06-17",
      38267557,
      18,
      2.23,
      0
    ],
    [
      "2026-06-18",
      29074406,
      11,
      1.62,
      1
    ],
    [
      "2026-06-19",
      52395312,
      24,
      3.11,
      13
    ],
    [
      "2026-06-20",
      58724243,
      12,
      2.6,
      0
    ],
    [
      "2026-06-21",
      16172756,
      5,
      0.96,
      0
    ],
    [
      "2026-06-25",
      50151397,
      15,
      1.83,
      0
    ],
    [
      "2026-06-26",
      76737823,
      19,
      3.38,
      6
    ],
    [
      "2026-06-27",
      17908614,
      14,
      1.44,
      0
    ],
    [
      "2026-06-28",
      8828375,
      7,
      0.75,
      7
    ],
    [
      "2026-06-29",
      34585932,
      33,
      3.64,
      0
    ],
    [
      "2026-06-30",
      26385325,
      22,
      2.08,
      0
    ],
    [
      "2026-07-01",
      4999322,
      15,
      0.97,
      0
    ],
    [
      "2026-07-04",
      361939,
      3,
      0.23,
      0
    ],
    [
      "2026-07-07",
      4327990,
      9,
      0.54,
      0
    ],
    [
      "2026-07-08",
      1286643,
      2,
      0.19,
      0
    ],
    [
      "2026-07-09",
      1549783,
      3,
      0.23,
      0
    ],
    [
      "2026-07-10",
      36401454,
      5,
      1.23,
      0
    ],
    [
      "2026-07-11",
      30007273,
      36,
      2.76,
      0
    ],
    [
      "2026-07-12",
      1682259,
      4,
      0.52,
      4
    ],
    [
      "2026-07-15",
      118162691,
      65,
      6.78,
      0
    ],
    [
      "2026-07-16",
      10520479,
      4,
      0.68,
      0
    ],
    [
      "2026-07-17",
      162648073,
      11,
      7.92,
      3
    ],
    [
      "2026-07-18",
      411169083,
      9,
      13.97,
      3
    ],
    [
      "2026-07-21",
      0,
      1,
      0.02,
      0
    ],
    [
      "2026-07-22",
      46258406,
      4,
      1.05,
      0
    ],
    [
      "2026-07-23",
      4774999,
      4,
      0.27,
      0
    ],
    [
      "2026-07-26",
      5567572,
      1,
      0.19,
      0
    ],
    [
      "2026-07-27",
      33408975,
      10,
      2.32,
      0
    ],
    [
      "2026-07-28",
      46667317,
      14,
      2.5,
      8
    ],
    [
      "2026-07-31",
      20293299,
      9,
      2.2,
      0
    ],
    [
      "2026-08-01",
      42603989,
      5,
      2.08,
      5
    ],
    [
      "2026-08-02",
      19676569,
      18,
      2.04,
      0
    ],
    [
      "2026-08-03",
      13850962,
      8,
      1.11,
      1
    ],
    [
      "2026-08-04",
      20291586,
      6,
      0.67,
      0
    ],
    [
      "2026-08-05",
      67235472,
      24,
      3.38,
      13
    ],
    [
      "2026-08-06",
      28824938,
      15,
      1.63,
      0
    ],
    [
      "2026-08-07",
      66079132,
      21,
      3.11,
      3
    ],
    [
      "2026-08-08",
      72814554,
      19,
      2.79,
      0
    ],
    [
      "2026-08-09",
      60977755,
      17,
      2.8,
      3
    ],
    [
      "2026-08-10",
      93538750,
      33,
      2.64,
      2
    ],
    [
      "2026-08-11",
      142623601,
      4,
      6.63,
      3
    ],
    [
      "2026-08-12",
      184705110,
      3,
      2.42,
      0
    ],
    [
      "2026-08-13",
      50801502,
      7,
      1.23,
      0
    ],
    [
      "2026-08-14",
      335131,
      2,
      0.08,
      0
    ],
    [
      "2026-08-16",
      1130382,
      1,
      0.12,
      0
    ],
    [
      "2026-08-17",
      101486318,
      7,
      5.09,
      0
    ],
    [
      "2026-08-18",
      73835134,
      10,
      2.13,
      0
    ],
    [
      "2026-08-19",
      43768946,
      15,
      1.88,
      9
    ],
    [
      "2026-08-20",
      5149585,
      2,
      0.42,
      0
    ],
    [
      "2026-08-21",
      1536324,
      3,
      0.1,
      0
    ],
    [
      "2026-08-22",
      26652125,
      22,
      2.12,
      0
    ],
    [
      "2026-08-23",
      172465384,
      30,
      6.74,
      2
    ],
    [
      "2026-08-24",
      196541385,
      53,
      6.1,
      22
    ],
    [
      "2026-08-25",
      181992848,
      42,
      7.39,
      22
    ],
    [
      "2026-08-26",
      25239532,
      6,
      1.09,
      1
    ],
    [
      "2026-08-27",
      108049166,
      19,
      3.22,
      3
    ],
    [
      "2026-08-28",
      98653945,
      26,
      3.98,
      6
    ],
    [
      "2026-08-29",
      156186671,
      17,
      5.08,
      7
    ],
    [
      "2026-08-30",
      70043632,
      26,
      2.69,
      4
    ],
    [
      "2026-08-31",
      356798698,
      23,
      6.78,
      4
    ],
    [
      "2026-09-01",
      32461024,
      9,
      1.07,
      0
    ],
    [
      "2026-09-02",
      148867275,
      17,
      4.75,
      0
    ],
    [
      "2026-09-03",
      21191713,
      3,
      0.99,
      1
    ],
    [
      "2026-09-04",
      170391546,
      27,
      7.33,
      0
    ],
    [
      "2026-09-05",
      84635134,
      20,
      4.62,
      8
    ],
    [
      "2026-09-06",
      32488171,
      13,
      2.18,
      6
    ],
    [
      "2026-09-07",
      110117728,
      25,
      6.1,
      2
    ],
    [
      "2026-09-08",
      70714342,
      18,
      3.61,
      1
    ],
    [
      "2026-09-09",
      226764987,
      8,
      7.36,
      0
    ],
    [
      "2026-09-11",
      2980444,
      1,
      0.18,
      0
    ],
    [
      "2026-09-12",
      49940677,
      21,
      3.05,
      1
    ],
    [
      "2026-09-13",
      16375561,
      3,
      0.57,
      0
    ],
    [
      "2026-09-14",
      11659564,
      12,
      0.56,
      0
    ],
    [
      "2026-09-15",
      11096825,
      10,
      0.69,
      0
    ],
    [
      "2026-09-16",
      0,
      1,
      0.02,
      0
    ],
    [
      "2026-09-17",
      56898503,
      9,
      4.57,
      0
    ],
    [
      "2026-09-18",
      54413550,
      13,
      3.92,
      1
    ],
    [
      "2026-09-19",
      76045285,
      24,
      4.87,
      0
    ],
    [
      "2026-09-20",
      74886339,
      20,
      3.71,
      0
    ],
    [
      "2026-09-21",
      73393276,
      21,
      3.09,
      0
    ],
    [
      "2026-09-22",
      11745968,
      2,
      0.42,
      0
    ],
    [
      "2026-09-23",
      52027441,
      10,
      2.29,
      0
    ],
    [
      "2026-09-24",
      118194783,
      20,
      4.88,
      6
    ],
    [
      "2026-09-26",
      38032299,
      8,
      0.96,
      0
    ],
    [
      "2026-09-27",
      20038960,
      11,
      1.63,
      2
    ],
    [
      "2026-09-28",
      19650700,
      6,
      1.17,
      0
    ],
    [
      "2026-09-29",
      13504542,
      5,
      1.49,
      0
    ],
    [
      "2026-09-30",
      83802679,
      5,
      3.5,
      0
    ],
    [
      "2026-10-01",
      106777753,
      21,
      7.39,
      0
    ],
    [
      "2026-10-02",
      66260431,
      17,
      6.44,
      0
    ],
    [
      "2026-10-03",
      86702148,
      30,
      7.0,
      0
    ],
    [
      "2026-10-04",
      87037958,
      26,
      5.68,
      10
    ],
    [
      "2026-10-05",
      49355155,
      23,
      3.08,
      5
    ],
    [
      "2026-10-06",
      3775649,
      4,
      0.12,
      0
    ],
    [
      "2026-10-07",
      6912165,
      6,
      0.58,
      0
    ],
    [
      "2026-10-08",
      135512290,
      10,
      3.95,
      0
    ],
    [
      "2026-10-09",
      195157214,
      11,
      4.2,
      0
    ],
    [
      "2026-10-10",
      14522018,
      6,
      0.96,
      0
    ],
    [
      "2026-10-11",
      953917,
      2,
      0.03,
      0
    ],
    [
      "2026-10-12",
      39887233,
      12,
      2.51,
      0
    ],
    [
      "2026-10-13",
      60564559,
      12,
      5.69,
      0
    ],
    [
      "2026-10-14",
      31528371,
      3,
      3.69,
      0
    ],
    [
      "2026-10-15",
      84730005,
      6,
      8.68,
      0
    ],
    [
      "2026-10-16",
      101898290,
      4,
      9.26,
      0
    ],
    [
      "2026-10-17",
      35362760,
      8,
      3.78,
      0
    ],
    [
      "2026-10-18",
      31285720,
      5,
      1.85,
      0
    ],
    [
      "2026-10-19",
      69986365,
      12,
      3.71,
      0
    ],
    [
      "2026-10-20",
      19200320,
      7,
      0.75,
      0
    ],
    [
      "2026-10-21",
      21493630,
      2,
      1.04,
      0
    ],
    [
      "2026-10-22",
      21400298,
      13,
      1.97,
      0
    ],
    [
      "2026-10-23",
      32588036,
      29,
      2.3,
      0
    ],
    [
      "2026-10-24",
      44857787,
      18,
      2.58,
      0
    ],
    [
      "2026-10-25",
      25086285,
      11,
      1.44,
      4
    ],
    [
      "2026-10-26",
      150301022,
      15,
      3.8,
      0
    ],
    [
      "2026-10-27",
      90606035,
      9,
      2.5,
      0
    ],
    [
      "2026-10-28",
      56310346,
      6,
      1.9,
      0
    ],
    [
      "2026-10-29",
      17710205,
      13,
      1.46,
      0
    ],
    [
      "2026-10-30",
      167470477,
      57,
      6.39,
      0
    ],
    [
      "2026-10-31",
      245571811,
      38,
      9.11,
      0
    ],
    [
      "2026-11-01",
      108961597,
      26,
      5.08,
      5
    ],
    [
      "2026-11-02",
      46308865,
      14,
      2.48,
      0
    ],
    [
      "2026-11-03",
      129973502,
      25,
      6.55,
      0
    ],
    [
      "2026-11-04",
      159771282,
      25,
      4.85,
      0
    ],
    [
      "2026-11-05",
      89730033,
      27,
      3.74,
      3
    ],
    [
      "2026-11-06",
      101896054,
      26,
      5.26,
      1
    ],
    [
      "2026-11-07",
      84168160,
      23,
      4.65,
      14
    ],
    [
      "2026-11-08",
      18214843,
      3,
      0.72,
      0
    ],
    [
      "2026-11-09",
      37994064,
      5,
      1.77,
      0
    ],
    [
      "2026-11-10",
      90446899,
      20,
      4.8,
      0
    ],
    [
      "2026-11-11",
      42793288,
      8,
      2.63,
      0
    ],
    [
      "2026-11-13",
      320255914,
      36,
      4.77,
      0
    ],
    [
      "2026-11-14",
      17897292,
      19,
      1.16,
      0
    ],
    [
      "2026-11-15",
      232826689,
      20,
      3.36,
      0
    ],
    [
      "2026-11-16",
      18706899,
      4,
      0.58,
      0
    ],
    [
      "2026-11-17",
      37367510,
      15,
      1.02,
      0
    ],
    [
      "2026-11-18",
      600643109,
      19,
      10.15,
      0
    ],
    [
      "2026-11-19",
      145959874,
      11,
      5.08,
      1
    ],
    [
      "2026-11-20",
      312225351,
      23,
      4.78,
      0
    ],
    [
      "2026-11-21",
      22037529,
      5,
      1.09,
      0
    ],
    [
      "2026-11-22",
      198533695,
      24,
      7.86,
      1
    ],
    [
      "2026-11-23",
      95546947,
      17,
      2.85,
      1
    ],
    [
      "2026-11-25",
      3917671,
      1,
      0.07,
      0
    ],
    [
      "2026-11-26",
      3302523,
      1,
      0.23,
      1
    ],
    [
      "2026-11-28",
      38767794,
      4,
      1.98,
      0
    ],
    [
      "2026-11-29",
      99228093,
      18,
      2.39,
      2
    ],
    [
      "2026-11-30",
      26548773,
      4,
      0.76,
      0
    ],
    [
      "2026-12-02",
      11003072,
      2,
      0.51,
      0
    ],
    [
      "2026-12-03",
      2252952,
      1,
      0.2,
      0
    ],
    [
      "2026-12-04",
      26244817,
      3,
      0.12,
      0
    ],
    [
      "2026-12-05",
      4684701,
      2,
      0.25,
      0
    ],
    [
      "2026-12-06",
      10693372,
      2,
      0.97,
      1
    ],
    [
      "2026-12-07",
      9764954,
      4,
      0.2,
      0
    ],
    [
      "2026-12-08",
      7013271,
      6,
      0.75,
      1
    ],
    [
      "2026-12-09",
      43170634,
      1,
      0.03,
      1
    ],
    [
      "2026-12-10",
      54813901,
      18,
      1.55,
      0
    ],
    [
      "2026-12-11",
      100960021,
      31,
      1.99,
      7
    ],
    [
      "2026-12-12",
      38466362,
      10,
      1.5,
      2
    ],
    [
      "2026-12-13",
      39532084,
      13,
      1.34,
      5
    ]
  ],
  "models": [
    {
      "model": "gpt-6.1-sol",
      "tokens": 2633647805
    },
    {
      "model": "gpt-5.6-luna",
      "tokens": 2468048685
    },
    {
      "model": "gpt-5.6-sol",
      "tokens": 1978756863
    },
    {
      "model": "gpt-6-astra",
      "tokens": 1193463594
    },
    {
      "model": "gpt-5.5",
      "tokens": 813709336
    },
    {
      "model": "gpt-6.1-terra",
      "tokens": 699391128
    },
    {
      "model": "gpt-6.2-sol",
      "tokens": 678686948
    },
    {
      "model": "gpt-6.2-astra",
      "tokens": 440885871
    },
    {
      "model": "gpt-6-luna",
      "tokens": 225360162
    },
    {
      "model": "gpt-6-sol",
      "tokens": 200663368
    }
  ],
  "subagents": [
    {
      "name": "Archimedes",
      "count": 3
    },
    {
      "name": "Kierkegaard",
      "count": 3
    },
    {
      "name": "Bacon",
      "count": 3
    },
    {
      "name": "Raman",
      "count": 3
    },
    {
      "name": "Boole",
      "count": 2
    },
    {
      "name": "Hubble",
      "count": 2
    },
    {
      "name": "Curie",
      "count": 2
    },
    {
      "name": "Jason",
      "count": 2
    },
    {
      "name": "Hume",
      "count": 2
    },
    {
      "name": "Planck",
      "count": 2
    },
    {
      "name": "Popper",
      "count": 2
    },
    {
      "name": "Aquinas",
      "count": 2
    },
    {
      "name": "Pasteur",
      "count": 1
    },
    {
      "name": "Poincare",
      "count": 1
    },
    {
      "name": "Godel",
      "count": 1
    },
    {
      "name": "Helmholtz",
      "count": 1
    },
    {
      "name": "Huygens",
      "count": 1
    },
    {
      "name": "Lovelace",
      "count": 1
    }
  ],
  "context_switching": {
    "multi_topic_days": 113,
    "ge3_topic_days": 46,
    "total_active_days": 237,
    "max_topics_day": {
      "date": "2026-10-02",
      "count": 5,
      "topics": [
        "acgn_apps",
        "linux_hack",
        "math_research",
        "ml_systems",
        "oss_rust"
      ]
    },
    "max_cwds_day": {
      "date": "2026-10-02",
      "count": 7
    },
    "max_threads_day": {
      "date": "2026-08-25",
      "count": 14
    }
  },
  "emotional_pulse": [
    {
      "month": "2026-01",
      "total": 8,
      "pushback_pct": 0.0,
      "directive_pct": 12.5,
      "praise_pct": 12.5,
      "aborts": 0
    },
    {
      "month": "2026-02",
      "total": 116,
      "pushback_pct": 14.7,
      "directive_pct": 19.0,
      "praise_pct": 0.9,
      "aborts": 5
    },
    {
      "month": "2026-03",
      "total": 135,
      "pushback_pct": 12.6,
      "directive_pct": 14.1,
      "praise_pct": 1.5,
      "aborts": 1
    },
    {
      "month": "2026-04",
      "total": 123,
      "pushback_pct": 9.8,
      "directive_pct": 15.4,
      "praise_pct": 1.6,
      "aborts": 10
    },
    {
      "month": "2026-05",
      "total": 158,
      "pushback_pct": 10.1,
      "directive_pct": 18.4,
      "praise_pct": 3.2,
      "aborts": 5
    },
    {
      "month": "2026-06",
      "total": 290,
      "pushback_pct": 11.0,
      "directive_pct": 15.5,
      "praise_pct": 1.7,
      "aborts": 21
    },
    {
      "month": "2026-07",
      "total": 209,
      "pushback_pct": 15.8,
      "directive_pct": 23.4,
      "praise_pct": 2.4,
      "aborts": 34
    },
    {
      "month": "2026-08",
      "total": 484,
      "pushback_pct": 12.4,
      "directive_pct": 22.5,
      "praise_pct": 4.5,
      "aborts": 43
    },
    {
      "month": "2026-09",
      "total": 334,
      "pushback_pct": 9.9,
      "directive_pct": 30.8,
      "praise_pct": 6.3,
      "aborts": 45
    },
    {
      "month": "2026-10",
      "total": 394,
      "pushback_pct": 8.9,
      "directive_pct": 25.9,
      "praise_pct": 6.3,
      "aborts": 11
    },
    {
      "month": "2026-11",
      "total": 392,
      "pushback_pct": 9.2,
      "directive_pct": 32.7,
      "praise_pct": 5.1,
      "aborts": 6
    },
    {
      "month": "2026-12",
      "total": 93,
      "pushback_pct": 5.4,
      "directive_pct": 32.3,
      "praise_pct": 6.5,
      "aborts": 1
    }
  ],
  "day_0718_hourly": [
    {
      "hour": 0,
      "tokens": 27057676,
      "msgs": 2
    },
    {
      "hour": 1,
      "tokens": 25254183,
      "msgs": 1
    },
    {
      "hour": 2,
      "tokens": 23241658,
      "msgs": 0
    },
    {
      "hour": 3,
      "tokens": 28859211,
      "msgs": 0
    },
    {
      "hour": 4,
      "tokens": 38125516,
      "msgs": 0
    },
    {
      "hour": 5,
      "tokens": 34540809,
      "msgs": 0
    },
    {
      "hour": 6,
      "tokens": 16384512,
      "msgs": 0
    },
    {
      "hour": 7,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 8,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 9,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 10,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 11,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 12,
      "tokens": 4009298,
      "msgs": 2
    },
    {
      "hour": 13,
      "tokens": 31150747,
      "msgs": 0
    },
    {
      "hour": 14,
      "tokens": 13514295,
      "msgs": 3
    },
    {
      "hour": 15,
      "tokens": 29904227,
      "msgs": 0
    },
    {
      "hour": 16,
      "tokens": 13627600,
      "msgs": 0
    },
    {
      "hour": 17,
      "tokens": 16838050,
      "msgs": 1
    },
    {
      "hour": 18,
      "tokens": 31445819,
      "msgs": 0
    },
    {
      "hour": 19,
      "tokens": 34038685,
      "msgs": 0
    },
    {
      "hour": 20,
      "tokens": 28424544,
      "msgs": 0
    },
    {
      "hour": 21,
      "tokens": 14752253,
      "msgs": 0
    },
    {
      "hour": 22,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 23,
      "tokens": 0,
      "msgs": 0
    }
  ],
  "day_1118_hourly": [
    {
      "hour": 0,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 1,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 2,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 3,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 4,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 5,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 6,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 7,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 8,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 9,
      "tokens": 2888327,
      "msgs": 1
    },
    {
      "hour": 10,
      "tokens": 100913815,
      "msgs": 2
    },
    {
      "hour": 11,
      "tokens": 95078258,
      "msgs": 1
    },
    {
      "hour": 12,
      "tokens": 25506419,
      "msgs": 0
    },
    {
      "hour": 13,
      "tokens": 0,
      "msgs": 0
    },
    {
      "hour": 14,
      "tokens": 48934705,
      "msgs": 3
    },
    {
      "hour": 15,
      "tokens": 88224499,
      "msgs": 0
    },
    {
      "hour": 16,
      "tokens": 58142272,
      "msgs": 0
    },
    {
      "hour": 17,
      "tokens": 58490822,
      "msgs": 1
    },
    {
      "hour": 18,
      "tokens": 15162017,
      "msgs": 1
    },
    {
      "hour": 19,
      "tokens": 12789383,
      "msgs": 2
    },
    {
      "hour": 20,
      "tokens": 22894483,
      "msgs": 2
    },
    {
      "hour": 21,
      "tokens": 21115767,
      "msgs": 1
    },
    {
      "hour": 22,
      "tokens": 37647203,
      "msgs": 4
    },
    {
      "hour": 23,
      "tokens": 12855139,
      "msgs": 1
    }
  ],
  "spoken_monthly": [
    {
      "m": "01",
      "p": 0.0
    },
    {
      "m": "02",
      "p": 0.9
    },
    {
      "m": "03",
      "p": 0.0
    },
    {
      "m": "04",
      "p": 3.3
    },
    {
      "m": "05",
      "p": 3.8
    },
    {
      "m": "06",
      "p": 0.3
    },
    {
      "m": "07",
      "p": 1.9
    },
    {
      "m": "08",
      "p": 8.5
    },
    {
      "m": "09",
      "p": 5.0
    },
    {
      "m": "10",
      "p": 3.0
    },
    {
      "m": "11",
      "p": 2.6
    },
    {
      "m": "12",
      "p": 1.1
    }
  ]
};
