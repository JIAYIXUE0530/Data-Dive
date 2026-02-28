import { useState, useMemo } from 'react'

function DataTable({ tableData, filters }) {
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedSegment, setSelectedSegment] = useState('')
  const [selectedLink, setSelectedLink] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [sortBy, setSortBy] = useState('total_sales')
  const [sortDir, setSortDir] = useState('desc')

  // 过滤数据
  const filteredData = useMemo(() => {
    return tableData.filter(row => {
      if (selectedBrand && row.brand !== selectedBrand) return false
      if (selectedSegment && row.segment !== selectedSegment) return false
      if (selectedLink && row.link !== selectedLink) return false
      if (selectedSubject && row.subject !== selectedSubject) return false
      return true
    })
  }, [tableData, selectedBrand, selectedSegment, selectedLink, selectedSubject])

  // 排序数据
  const sortedData = useMemo(() => {
    const sorted = [...filteredData]
    sorted.sort((a, b) => {
      let aVal = a[sortBy]
      let bVal = b[sortBy]
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal
    })
    return sorted
  }, [filteredData, sortBy, sortDir])

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDir('desc')
    }
  }

  return (
    <div className="w-full">
      {/* 筛选条件 */}
      <div className="mb-8 bg-[var(--bg-secondary)]/50 rounded-xl p-6 border border-[var(--border-subtle)]">
        <h3 className="font-semibold text-[var(--text-primary)] mb-4">筛选条件</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 品牌筛选 */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">品牌</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-forest)]"
            >
              <option value="">全部品牌</option>
              {filters.brands.map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>
          </div>

          {/* 学段筛选 */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">学段</label>
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-forest)]"
            >
              <option value="">全部学段</option>
              {filters.segments.map((segment) => (
                <option key={segment} value={segment}>{segment}</option>
              ))}
            </select>
          </div>

          {/* 链路筛选 */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">链路</label>
            <select
              value={selectedLink}
              onChange={(e) => setSelectedLink(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-forest)]"
            >
              <option value="">全部链路</option>
              {filters.links.map((link) => (
                <option key={link} value={link}>{link}</option>
              ))}
            </select>
          </div>

          {/* 学科筛选 */}
          <div>
            <label className="block text-sm text-[var(--text-secondary)] mb-2">学科</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-forest)]"
            >
              <option value="">全部学科</option>
              {filters.subjects.map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="overflow-x-auto border border-[var(--border-subtle)] rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="px-4 py-3 text-left text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('brand')}>
                品牌 {sortBy === 'brand' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-left text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('segment')}>
                学段 {sortBy === 'segment' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-left text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('link')}>
                链路 {sortBy === 'link' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-left text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('subject')}>
                学科 {sortBy === 'subject' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-left text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('product')}>
                商品名称 {sortBy === 'product' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-right text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('price')}>
                价格 {sortBy === 'price' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-right text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('total_sales')}>
                总销量 {sortBy === 'total_sales' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-right text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('avg_daily_sales')}>
                日均销量 {sortBy === 'avg_daily_sales' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
              <th className="px-4 py-3 text-right text-[var(--text-primary)] font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]" onClick={() => handleSort('max_daily_sales')}>
                日最高 {sortBy === 'max_daily_sales' && <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.length > 0 ? (
              sortedData.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-secondary)]/30'}>
                  <td className="px-4 py-3 text-[var(--text-primary)]">{row.brand}</td>
                  <td className="px-4 py-3 text-[var(--text-primary)]">{row.segment}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      row.link === '低价' ? 'bg-[var(--accent-terracotta)]/10 text-[var(--accent-terracotta)]' :
                      row.link === '中价' ? 'bg-[var(--accent-gold)]/10 text-[var(--accent-gold)]' :
                      'bg-[var(--accent-forest)]/10 text-[var(--accent-forest)]'
                    }`}>
                      {row.link}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-primary)]">{row.subject}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)] truncate" title={row.product}>{row.product}</td>
                  <td className="px-4 py-3 text-right text-[var(--text-primary)] font-mono">¥{row.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-[var(--text-primary)] font-mono font-semibold">{row.total_sales.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-[var(--text-secondary)] font-mono">{row.avg_daily_sales}</td>
                  <td className="px-4 py-3 text-right text-[var(--text-secondary)] font-mono">{row.max_daily_sales}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="px-4 py-8 text-center text-[var(--text-muted)]">
                  没有匹配的数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 统计信息 */}
      <div className="mt-4 text-sm text-[var(--text-secondary)]">
        显示 <span className="font-semibold text-[var(--text-primary)]">{sortedData.length}</span> 条记录，
        总销量 <span className="font-semibold text-[var(--text-primary)]">{sortedData.reduce((sum, r) => sum + r.total_sales, 0).toLocaleString()}</span>
      </div>
    </div>
  )
}

export default DataTable
