#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import pandas as pd
import json
from datetime import datetime
from pathlib import Path

# 读取数据
file_path = "/Users/jasper./claude_skill/Data Dive/data-dive/uploads/24~25年所有竞品销量数据（自播+达播）.xlsx"
df = pd.read_excel(file_path, sheet_name=0)

# 获取日期列（跳过前6列元数据）
date_columns = [col for col in df.columns if isinstance(col, datetime)]
date_columns.sort()

# 将datetime列转换为日期字符串，格式为年-月
def get_month_key(dt):
    return f"{dt.year}-{dt.month:02d}"

# 创建月份列映射
month_columns = {col: get_month_key(col) for col in date_columns}

# 转换值为浮点数的辅助函数
def convert_to_float(val):
    """转换值为浮点数"""
    try:
        if pd.isna(val):
            return 0
        if isinstance(val, str):
            return float(val.strip())
        return float(val)
    except:
        return 0

# 获取独特的链路、学段、竞品
links = [x for x in df['链路'].unique() if pd.notna(x) and x != 'nan']  # 低价、中价、正价
segments = [x for x in df['学段'].unique() if pd.notna(x) and x in ['小学', '初中', '高中']]  # 只保留要求的学段
brands = [x for x in df['竞品'].dropna().unique() if pd.notna(x)]

print(f"链路: {links}")
print(f"学段: {segments}")
print(f"品牌: {brands}")
print(f"日期范围: {date_columns[0].strftime('%Y-%m-%d')} 到 {date_columns[-1].strftime('%Y-%m-%d')}")

# 生成9张图表（3链路 × 3学段）- 确保所有组合都被生成
charts = []
chart_id = 1

for link in ['低价', '中价', '正价']:
    for segment in ['小学', '初中', '高中']:
        # 筛选该链路和学段的数据
        filtered_df = df[(df['链路'] == link) & (df['学段'] == segment) & 
                         (df['链路'].notna()) & (df['学段'].notna())].copy()
        
        # 按品牌聚合，计算各品牌各月的销量
        monthly_sales = {}
        # 先找出该维度有哪些品牌
        brands_in_this_dimension = set(filtered_df['竞品'].dropna().unique())
        
        for brand in brands_in_this_dimension:
            brand_data = filtered_df[filtered_df['竞品'] == brand]
            if len(brand_data) == 0:
                continue
            
            # 计算每个月的总销量
            monthly = {}
            for date_col in date_columns:
                month_key = month_columns[date_col]
                if month_key not in monthly:
                    monthly[month_key] = 0
                # 转换销量值为浮点数
                sales_val = convert_to_float(brand_data[date_col].sum())
                monthly[month_key] += sales_val
            
            # 包含所有品牌，即使销量为0
            monthly_sales[brand] = monthly
        
        # 如果没有数据，创建一个空的图表
        if not monthly_sales:
            # 获取所有月份（即使没有数据）
            all_months = [f"{i:04d}-{j:02d}" for i in [2025] for j in range(1, 13)]
            chart_data = {
                'x_labels': all_months,
                'series': {}
            }
        else:
            # 获取所有月份
            all_months = sorted(set().union(*[set(m.keys()) for m in monthly_sales.values()]))
            
            # 构造图表数据
            chart_data = {
                'x_labels': all_months,
                'series': {}
            }
            
            for brand, monthly in monthly_sales.items():
                chart_data['series'][brand] = [int(monthly.get(month, 0)) for month in all_months]
        
        chart = {
            'id': chart_id,
            'title': f'{link}链路 × {segment}学段 - 品牌月销量趋势',
            'description': f'展示{link}链路{segment}学段各品牌在2025年的月销量变化趋势。' if monthly_sales else f'暂无{link}链路{segment}学段的销售数据。',
            'data_support': f'数据来源：{link}{segment}学段商品销售数据，共涵盖{len(filtered_df)}个商品。' if len(filtered_df) > 0 else '该分组暂无数据',
            'source_files': ['24~25年所有竞品销量数据（自播+达播）.xlsx'],
            'importance': 'high' if link == '中价' and segment in ['小学', '初中'] else 'medium',
            'chart_type': 'line' if monthly_sales else 'none',
            'chart_data': chart_data,
            'metadata': {
                'link': link,
                'segment': segment,
                'total_products': len(filtered_df),
                'total_brands': len(monthly_sales)
            }
        }
        charts.append(chart)
        chart_id += 1

print(f"\n生成了 {len(charts)} 张图表")

# 准备数据表格数据（按链路、学段分组）
table_data = []
for _, row in df.iterrows():
    # 跳过链路或学段为NaN的数据
    if pd.isna(row['链路']) or pd.isna(row['学段']):
        continue
    
    # 计算该商品的总销量，将所有值转换为浮点数
    daily_sales = [convert_to_float(row[col]) for col in date_columns]
    total_sales = int(sum(daily_sales)) if daily_sales else 0
    
    # 处理价格字段（可能是"19/29"这样的格式）
    price_str = row['价格']
    try:
        if pd.notna(price_str):
            if isinstance(price_str, str) and '/' in price_str:
                price = float(price_str.split('/')[0])
            else:
                price = float(price_str)
        else:
            price = 0
    except:
        price = 0
    
    table_data.append({
        'brand': row['竞品'] if pd.notna(row['竞品']) else None,
        'segment': row['学段'] if pd.notna(row['学段']) else None,
        'link': row['链路'] if pd.notna(row['链路']) else None,
        'subject': row['学科'] if pd.notna(row['学科']) else None,
        'product': row['商品'] if pd.notna(row['商品']) else None,
        'price': price,
        'total_sales': total_sales,
        'avg_daily_sales': int(total_sales / len(date_columns)) if date_columns else 0,
        'max_daily_sales': int(max(daily_sales)) if daily_sales else 0
    })

# 按链路、学段、品牌排序
table_data.sort(key=lambda x: (x['link'], x['segment'], x['brand'], -x['total_sales']))

print(f"准备了 {len(table_data)} 行表格数据")

# 构造完整的报告JSON
report = {
    'meta': {
        'title': '2025年竞品销量日报看板',
        'generated_at': datetime.now().isoformat(),
        'version': '1.0'
    },
    'summary': {
        'overall': f'2025年竞品销量分析报告，涵盖{len(brands)}个品牌、{len(df)}个商品。通过链路（低中正价）和学段（小初高）的9个维度交叉分析，展示各品牌的月销量趋势。',
        'total_conclusions': len(charts),
        'high_importance_count': sum(1 for c in charts if c['importance'] == 'high'),
        'source_files': ['24~25年所有竞品销量数据（自播+达播）.xlsx']
    },
    'conclusions': charts,
    'table_data': {
        'columns': ['brand', 'segment', 'link', 'subject', 'product', 'price', 'total_sales', 'avg_daily_sales', 'max_daily_sales'],
        'column_labels': ['品牌', '学段', '链路', '学科', '商品名称', '价格', '总销量', '日均销量', '日最高销量'],
        'data': table_data
    },
    'filters': {
        'brands': sorted([x for x in set(t['brand'] for t in table_data) if pd.notna(x)]),
        'segments': sorted([x for x in set(t['segment'] for t in table_data) if pd.notna(x)]),
        'links': sorted([x for x in set(t['link'] for t in table_data) if pd.notna(x)]),
        'subjects': sorted([x for x in set(t['subject'] for t in table_data) if pd.notna(x)])
    }
}

# 保存报告
output_dir = Path('/Users/jasper./claude_skill/Data Dive/data-dive/outputs/reports')
output_dir.mkdir(parents=True, exist_ok=True)

filename = f"report-{datetime.now():%Y-%m-%d}-daily-dashboard.json"
output_path = output_dir / filename

with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(report, f, ensure_ascii=False, indent=2)

print(f"\n报告已生成: {output_path}")

# 更新报告索引
index_path = output_dir / 'reports-index.json'
try:
    with open(index_path, 'r', encoding='utf-8') as f:
        index = json.load(f)
except:
    index = {'reports': []}

report_id = filename.replace('.json', '')
index['reports'] = [r for r in index['reports'] if r['id'] != report_id]
index['reports'].insert(0, {
    'id': report_id,
    'title': report['meta']['title'],
    'filename': filename,
    'created_at': report['meta']['generated_at'],
    'summary_preview': report['summary']['overall'][:100] + '...',
    'stats': {
        'total_conclusions': report['summary']['total_conclusions'],
        'high_importance': report['summary']['high_importance_count'],
        'source_files': len(report['summary']['source_files'])
    }
})

with open(index_path, 'w', encoding='utf-8') as f:
    json.dump(index, f, ensure_ascii=False, indent=2)

print(f"报告索引已更新")
print(f"报告ID: {report_id}")
