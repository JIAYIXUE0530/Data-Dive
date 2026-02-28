# Data Dive

数据洞察分析系统。

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173

## 分析数据

1. 将数据文件放入 `uploads/` 目录（支持 Excel/PDF/Word/CSV/TXT）
2. 告诉我你想分析什么
3. 我会应用专业分析方法论，为你生成完整报告

## 技术栈

- **前端**：React 18 + Tailwind CSS + Recharts
- **后端**：Python 3.10+ + Pandas
- **构建**：Vite 6
- **数据处理**：支持 Excel、PDF、Word、CSV、TXT

## 项目结构

```
data-dive/
├── src/                          # 前端源代码
│   ├── pages/                    # 页面组件
│   ├── components/               # 可复用组件
│   ├── utils/                    # 工具函数
│   ├── App.jsx
│   └── main.jsx
├── .claude/                      # Claude Skill 配置
│   └── skills/
│       └── data-insight-orchestrator/
│           ├── SKILL.md
│           ├── scripts/          # Python 分析脚本
│           └── references/       # 方法论参考
├── outputs/                      # 生成的报告
│   ├── reports/
│   └── charts/
├── uploads/                      # 上传的数据文件
├── vite.config.js
├── tailwind.config.js
├── package.json
└── index.html
```

## 核心功能

### ✨ 假设驱动分析
- 不是"看看数据说什么"，而是"用数据验证假设"
- 构建假设树，按优先级验证
- So What 追问链：现象 → 含义 → 行动 → 预期

### 📊 专业可视化
- 支持多种图表类型（线性趋势、柱状对比、饼图构成、散点分布）
- 设计规范严格（避免3D、选对图表类型、标签完整）
- 高度可定制

### 🎯 偏差检验
关键的分析方法：
- 辛普森悖论：分组后结论是否反转？
- 幸存者偏差：是否遗漏了失败案例？
- 相关≠因果：真的是因果关系吗？

### 📈 驱动因素分析
分解复杂问题，找到核心驱动因素：
```
销售额 = 访问量 × 转化率 × 客户价值
       = (付费 + 自然) × (品类 × 页面 × 购物车) × (件单价 × 复购)
```

## API 端点

### 获取所有报告索引
```
GET /outputs/reports/reports-index.json
```

响应示例：
```json
{
  "reports": [
    {
      "id": "report-2024-01-01-sales",
      "title": "销售数据分析报告",
      "filename": "report-2024-01-01-sales.json",
      "created_at": "2024-01-01T12:00:00",
      "summary_preview": "Q1销售额830万，环比增长12%...",
      "stats": {
        "total_conclusions": 5,
        "high_importance": 2,
        "source_files": 2
      }
    }
  ]
}
```

### 获取单个报告
```
GET /outputs/reports/{filename}
```

报告格式：
```json
{
  "meta": {
    "title": "报告标题",
    "generated_at": "2024-01-01T12:00:00",
    "version": "1.0"
  },
  "summary": {
    "overall": "摘要文本",
    "total_conclusions": 5,
    "high_importance_count": 2,
    "source_files": ["sales.xlsx"]
  },
  "conclusions": [
    {
      "id": 1,
      "title": "关键发现标题",
      "description": "详细描述",
      "data_support": "具体数据支撑",
      "source_files": ["sales.xlsx"],
      "importance": "high|medium|low",
      "chart_type": "bar|line|pie|scatter",
      "chart_data": { /* 图表数据 */ }
    }
  ]
}
```

## Python 脚本使用

### 1. 文件处理

```python
from .claude.skills.data-insight-orchestrator.scripts.file_processor import FileProcessor

processor = FileProcessor('uploads')
files = processor.scan_files()

# 处理单个文件
result = processor.process_file('uploads/data.xlsx')
```

### 2. 报告生成

```python
from .claude.skills.data-insight-orchestrator.scripts.report_builder import ReportBuilder
from datetime import datetime

builder = ReportBuilder()
report = builder.build_report(
    title='我的分析报告',
    overall_summary='核心发现摘要',
    conclusions=[
        {
            'id': 1,
            'title': '关键发现',
            'description': '详细描述',
            'data_support': '数据支撑',
            'source_files': ['file.xlsx'],
            'importance': 'high',
            'chart_type': 'line',
            'chart_data': {...}
        }
    ],
    source_files=['file.xlsx']
)

filename = f"report-{datetime.now():%Y-%m-%d}-example.json"
builder.save_report(report, filename)
builder.update_index(report, filename)
```

## 分析方法论参考

项目包含完整的方法论参考资料：

- **假设驱动分析**：明确假设，用数据验证假设
- **认知偏差检验**：防止辛普森悖论、幸存者偏差、相关≠因果
- **驱动因素树**：系统化分解问题，找关键驱动因素
- **数据故事讲述**：用SCR结构讲述数据故事
- **图表设计规则**：选择正确的图表，避免常见设计错误
- **通用分析框架**：MECE、金字塔原理、5W1H

## 常见问题

### Q: 如何添加新的数据文件？
A: 将文件（xlsx/pdf/docx/csv/txt）放入 `uploads/` 目录，运行分析即可。

### Q: 如何定制报告样式？
A: 修改 `src/components/` 中的React组件或 `src/index.css` 中的样式定义。

### Q: 如何导出为PDF？
A: 进入报告页面，点击"导出 PDF"按钮，浏览器将触发打印对话框。

### Q: 如何扩展图表类型？
A: 在 `src/components/ChartContainer.jsx` 中添加新的图表渲染逻辑。

---

**Generated**: 2025年2月28日
**Version**: 1.0.0
