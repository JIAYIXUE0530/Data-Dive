#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import pandas as pd
import json
from pathlib import Path

# 读取Excel文件
file_path = "/Users/jasper./claude_skill/Data Dive/data-dive/uploads/24~25年所有竞品销量数据（自播+达播）.xlsx"

# 获取所有工作表名称
excel_file = pd.ExcelFile(file_path)
print("工作表名称:", excel_file.sheet_names)
print()

# 读取第一个工作表
for sheet_name in excel_file.sheet_names[:3]:  # 只显示前3个
    df = pd.read_excel(file_path, sheet_name=sheet_name)
    print(f"=== {sheet_name} ===")
    print(f"形状: {df.shape}")
    print(f"列名: {list(df.columns)}")
    print(f"前3行:\n{df.head(3)}")
    print(f"数据类型:\n{df.dtypes}")
    print()
