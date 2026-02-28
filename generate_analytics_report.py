#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import pandas as pd
import json
from datetime import datetime
from pathlib import Path
from collections import defaultdict

# 读取新的标准格式数据
file_path = "/Users/jasper./claude_skill/Data Dive/data-dive/uploads/竞品销量数据_数据库标准格式.xlsx"
df = pd.read_excel(file_path, sheet_name='销量数据表')

print(f"加载数据：{df.shape[0]} 行 × {df.shape[1]} 列")

# 数据清洗和准备
df['销售日期'] = pd.to_datetime(df['销售日期'])

# 获取基本维度信息
brands = sorted(df['竞品'].unique())
segments = sorted(df['学段'].dropna().unique())
links = sorted(df['链路'].dropna().unique())
subjects = sorted(df['学科'].dropna().unique())

print(f"\n维度统计：")
print(f"  品牌({len(brands)}): {brands}")
print(f"  学段({len(segments)}): {segments}")
print(f"  链路({len(links)}): {links}")
print(f"  学科({len(subjects)}): {subjects}")

# 筛选标准学段（小学、初中、高中）
valid_segments = [s for s in segments if s in ['小学', '初中', '高中']]
print(f"  有效学段: {valid_segments}")

# 生成9个图表（3链路 × 3学段）
charts = []
chart_id = 1

for link in valid_segments if len(valid_segments) != 3 else []:
    pass

# 重新定义：链路是低价、中价、正价，学段是小学、初中、高中
links_to_use = [l for l in links if l in ['低价', '中价', '正价']]
segments_to_use = [s for s in segments if s in ['小学', '初中', '高中']]

print(f"\n用于分析的维度：")
print(f"  链路: {links_to_use}")
print(f"  学段: {segments_to_use}")

for link in links_to_use:
    for segment in segments_to_use:
        # 筛选该维度的数据
        filtered_df = df[(df['链路'] == link) & (df['学段'] == segment)].copy()
        
        # 按销售日期和品牌聚合
        daily_sales = filtered_df.groupby(['销售日期', '竞品'])['销量'].sum().reset_index()
        daily_sales['年月'] = daily_sales['销售日期'].dt.strftime('%Y-%m')
        
        # 按年月和品牌聚合为月销量
        monthly_sales_data = daily_sales.groupby(['年月', '竞品'])['销量'].sum().reset_index()
        
        # 获取所有月份和品牌
        all_months = sorted(monthly_sales_data['年月'].unique())
        all_brands_in_dim = sorted(monthly_sales_data['竞品'].unique())
        
        # 构造图表数据
        chart_data = {
            'x_labels': all_months,
            'series': {}
        }
        
        for brand in all_brands_in_dim:
            brand_monthly = monthly_sales_data[monthly_sales_data['竞品'] == brand]
            # 创建完整的月份列表，缺失的月份设为0
            sales_list = []
            month_dict = dict(zip(brand_monthly['年月'], brand_monthly['销量']))
            for month in all_months:
                sales_list.append(int(month_dict.get(month, 0)))
            chart_data['series'][brand] = sales_list
        
        # 统计元数据
        total_products = filtered_df['商品'].nunique()
        total_sales = int(daily_sales['销量'].sum())
        
        chart = {
            'id': chart_id,
            'title': f'{link}链路 × {segment}学段 - 品牌月销量趋势',
            'description': f'展示{link}链路{segment}学段各品牌在2025年的月销量变化趋势。' if total_sales > 0 else f'暂无{link}链路{segment}学段的销售数据。',
            'data_support': f'数据来源：{link}{segment}学段商品销售数据，共涵盖{total_products}个商品，总销量{total_sales}。',
            'source_files': ['竞品销量数据_数据库标准格式.xlsx'],
            'importance': 'high' if total_sales > 500000 else 'medium' if total_sales > 0 else 'low',
            'chart_type': 'line' if len(all_brands_in_dim) > 0 else 'none',
            'chart_data': chart_data,
            'metadata': {
                'link': link,
                'segment': segment,
                'total_products': total_products,
                'total_brands': len(all_brands_in_dim),
                'total_sales': total_sales
            }
        }
        charts.append(chart)
        
        print(f"\n{link}×{segment}: {total_products} 商品，{len(all_brands_in_dim)} 品牌，销量 {total_sales:,}")
        for brand in sorted(all_brands_in_dim):
            brand_total = daily_sales[daily_sales['竞品'] == brand]['销量'].sum()
            print(f"  - {brand}: {int(brand_total):,}")
        
        chart_id += 1

print(f"\n生成了 {len(charts)} 张图表")

# 生成详细的数据表格（按商品级别）
print("\n生成数据表格...")
table_records = []

# 获取所有商品的详细信息
products = df.drop_duplicates(subset=['ID', '商品']).copy()

for _, product in products.iterrows():
    # 找出该商品的相关销售数据
    product_sales = df[df['商品'] == product['商品']].copy()
    
    if len(product_sales) == 0:
        continue
    
    # 计算销售统计
    total_sales = product_sales['销量'].sum()
    avg_daily = int(total_sales / 365) if total_sales > 0 else 0
    max_daily = product_sales['销量'].max() if len(product_sales) > 0 else 0
    
    # 获取产品属性（使用最常见的值）
    brand = product_sales['竞品'].iloc[0]
    segment = product_sales['学段'].iloc[0] if pd.notna(product_sales['学段'].iloc[0]) else None
    link = product_sales['链路'].iloc[0] if pd.notna(product_sales['链路'].iloc[0]) else None
    subject = product_sales['学科'].iloc[0] if pd.notna(product_sales['学科'].iloc[0]) else None
    
    # 处理价格字段（可能是"19/29"这样的格式）
    price = 0
    if pd.notna(product['价格']):
        price_str = str(product['价格'])
        if '/' in price_str:
            try:
                price = float(price_str.split('/')[0])
            except:
                price = 0
        else:
            try:
                price = float(price_str)
            except:
                price = 0
    
    table_records.append({
        'product_id': product['ID'],
        'brand': brand,
        'segment': segment,
        'link': link,
        'subject': subject,
        'product': product['商品'],
        'price': price,
        'total_sales': int(total_sales),
        'avg_daily_sales': avg_daily,
        'max_daily_sales': int(max_daily)
    })

# 按销量排序
table_records.sort(key=lambda x: (-x['total_sales'], x['brand']))

print(f"生成了 {len(table_records)} 条产品记录")

# 统计全局信息
start_date = df['销售日期'].min().strftime('%Y-%m-%d')
end_date = df['销售日期'].max().strftime('%Y-%m-%d')
date_range = f"{start_date} 到 {end_date}"
total_sales_all = int(df['销量'].sum())

# 日报节点（最后一天）
last_date = df['销售日期'].max().strftime('%Y-%m-%d')
last_day_sales = int(df.loc[df['销售日期'] == df['销售日期'].max(), '销量'].sum())
# 计算当天各品牌销量排名前3
last_day_brands = df[df['销售日期'] == df['销售日期'].max()].groupby('竞品')['销量'].sum().nlargest(3).to_dict()


# 构造完整报告
report = {
    'meta': {
        'title': '2025年竞品销量分析报告',
        'generated_at': datetime.now().isoformat(),
        'version': '2.0',
        'data_source': '竞品销量数据_数据库标准格式.xlsx'
    },
    'summary': {
        'overall': f'2025年竞品销量分析报告，涵盖{len(brands)}个品牌、{len(table_records)}个商品。通过链路（{", ".join(links_to_use)}）和学段（{", ".join(segments_to_use)}）的{len(links_to_use)*len(segments_to_use)}个维度交叉分析，展示各品牌的月销量趋势。数据覆盖{date_range}。',
        'date_range': date_range,
        'total_sales': total_sales_all,
        'total_brands': len(brands),
        'total_products': len(table_records),
        'total_conclusions': len(charts),
        'high_importance_count': sum(1 for c in charts if c['importance'] == 'high'),
        'source_files': ['竞品销量数据_数据库标准格式.xlsx'],
        # 日报节点信息
        'last_day': last_date,
        'last_day_sales': last_day_sales,
        'top_brands_last_day': last_day_brands
    },

    'conclusions': charts,
    'table_data': {
        'columns': ['product_id', 'brand', 'segment', 'link', 'subject', 'product', 'price', 'total_sales', 'avg_daily_sales', 'max_daily_sales'],
        'column_labels': ['商品ID', '品牌', '学段', '链路', '学科', '商品名称', '价格', '总销量', '日均销量', '日最高销量'],
        'data': table_records
    },
    'filters': {
        'brands': sorted([b for b in brands if pd.notna(b)]),
        'segments': sorted([s for s in segments_to_use if pd.notna(s)]),
        'links': sorted([l for l in links_to_use if pd.notna(l)]),
        'subjects': sorted([s for s in subjects if pd.notna(s)])
    }
}

# 保存报告
output_dir = Path('/Users/jasper./claude_skill/Data Dive/data-dive/outputs/reports')
output_dir.mkdir(parents=True, exist_ok=True)

filename = f"report-{datetime.now():%Y-%m-%d}-competitive-analysis.json"
output_path = output_dir / filename

with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(report, f, ensure_ascii=False, indent=2)

print(f"\n✓ 报告已生成: {output_path}")

# 更新报告索引
index_path = output_dir / 'reports-index.json'
try:
    with open(index_path, 'r', encoding='utf-8') as f:
        index = json.load(f)
except:
    index = {'reports': []}

report_id = filename.replace('.json', '')
# 移除同ID的旧报告
index['reports'] = [r for r in index['reports'] if r['id'] != report_id]
# 在最前面插入新报告
index['reports'].insert(0, {
    'id': report_id,
    'title': report['meta']['title'],
    'filename': filename,
    'created_at': report['meta']['generated_at'],
    'summary_preview': report['summary']['overall'][:150] + '...',
    'stats': {
        'total_conclusions': report['summary']['total_conclusions'],
        'high_importance': report['summary']['high_importance_count'],
        'total_products': report['summary']['total_products'],
        'total_sales': report['summary']['total_sales']
    }
})

with open(index_path, 'w', encoding='utf-8') as f:
    json.dump(index, f, ensure_ascii=False, indent=2)

print(f"✓ 报告索引已更新")
print(f"✓ 报告ID: {report_id}")
print(f"\n生成统计：")
print(f"  - 图表: {len(charts)} 个")
print(f"  - 产品: {len(table_records)} 个")
print(f"  - 总销量: {total_sales_all:,}")
print(f"  - 品牌: {len(brands)} 个")
print(f"  - 日期范围: {date_range}")
