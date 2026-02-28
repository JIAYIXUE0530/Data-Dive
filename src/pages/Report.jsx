import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import Header from '../components/Header'
import InsightCard from '../components/InsightCard'
import DataTable from '../components/DataTable'
import ExportButton from '../components/ExportButton'
import { exportToPDF, generateFilename } from '../utils/pdfExporter'

function Report() {
  const { reportId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const reportRef = useRef(null)

  const handleExportPDF = async () => {
    const filename = generateFilename(report?.meta?.title?.slice(0, 20) || 'report')
    await exportToPDF(reportRef.current, filename)
  }

  useEffect(() => {
    loadReport()
  }, [reportId])

  const loadReport = async () => {
    setLoading(true)
    try {
      let filename = 'report.json'
      if (reportId) {
        const indexResponse = await fetch('/outputs/reports/reports-index.json')
        if (indexResponse.ok) {
          const indexData = await indexResponse.json()
          const reportEntry = indexData.reports?.find(r => r.id === reportId)
          if (reportEntry?.filename) filename = reportEntry.filename
        }
      }
      const response = await fetch(`/outputs/reports/${filename}`)
      if (response.ok) {
        const data = await response.json()
        setReport(data)
      }
    } catch (err) {
      console.log('Error loading report:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto relative">
            <div className="absolute inset-0 rounded-full border-2 border-[var(--border-subtle)]" />
            <div className="absolute inset-0 rounded-full border-2 border-[var(--accent-forest)] border-t-transparent animate-spin" />
          </div>
          <p className="mt-6 text-[var(--text-secondary)] text-sm">加载报告中...</p>
        </div>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[var(--text-secondary)] font-display text-xl mb-4">暂无报告数据</p>
          <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-forest)] text-white rounded-lg">
            返回存档
          </Link>
        </div>
      </div>
    )
  }

  const formatDate = (isoString) => {
    try {
      return new Date(isoString).toLocaleString('zh-CN', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
      })
    } catch { return isoString }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] relative">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 dot-pattern opacity-40" />
      </div>

      <Header title={report.meta?.title} />

      <main ref={reportRef} className="relative max-w-6xl mx-auto px-6 lg:px-8 pt-32 pb-24">
        {/* Navigation */}
        <nav className="mb-8 opacity-0 animate-fade-in-up flex items-center justify-between">
          <Link to="/" className="group inline-flex items-center gap-2 px-4 py-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-full text-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>存档</span>
          </Link>
          <ExportButton onClick={handleExportPDF} />
        </nav>

        {/* Summary Section */}
        <section className="mb-20 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-4 mb-8">
            <span className="text-[11px] font-bold text-[var(--accent-terracotta)] uppercase tracking-[0.2em]">摘要概览</span>
            <div className="flex-1 h-px bg-gradient-to-r from-[var(--accent-terracotta)]/30 to-transparent" />
          </div>
          <div className="relative bg-[var(--bg-card)] rounded-3xl border border-[var(--border-subtle)] shadow-editorial overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--accent-forest)] via-[var(--accent-gold)] to-[var(--accent-terracotta)]" />
            <div className="relative p-8 lg:p-12">
              <div className="flex flex-wrap gap-8 mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--accent-forest)]/10 flex items-center justify-center">
                    <svg className="w-7 h-7 text-[var(--accent-forest)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-display text-4xl font-bold text-[var(--text-primary)]">{report.summary?.total_conclusions || 0}</p>
                    <p className="text-xs text-[var(--text-tertiary)] font-semibold uppercase tracking-wider mt-1">核心发现</p>
                  </div>
                </div>
              </div>
              <div className="divider-ornament mb-8">
                <svg className="w-6 h-6 text-[var(--accent-gold)]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L9.5 8.5 3 9.5l5 4.5-1.5 6.5 5.5-3.5 5.5 3.5-1.5-6.5 5-4.5-6.5-1z"/>
                </svg>
              </div>
              <p className="text-[var(--text-primary)] text-xl lg:text-2xl leading-relaxed font-display">{report.summary?.overall}</p>
            </div>
          </div>
        </section>

        {/* Daily Snapshot Section */}
        {report.summary?.last_day && (
          <section className="mb-10 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-bold text-[var(--accent-gold)] uppercase tracking-[0.2em]">日报</span>
              <div className="flex-1 h-px bg-gradient-to-r from-[var(--accent-gold)]/30 to-transparent" />
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
              截至 {report.summary.last_day}
            </h2>
            <p className="mt-2 text-[var(--text-secondary)]">
              当日总销量：{report.summary.last_day_sales?.toLocaleString()}
            </p>
            {report.summary.top_brands_last_day && (
              <ul className="mt-2 list-disc list-inside text-[var(--text-secondary)]">
                {Object.entries(report.summary.top_brands_last_day).map(([brand, sales]) => (
                  <li key={brand}>{brand}: {sales.toLocaleString()}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Insight Cards */}
        <section className="mb-10 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-bold text-[var(--accent-forest)] uppercase tracking-[0.2em]">详细发现</span>
            <div className="flex-1 h-px bg-gradient-to-r from-[var(--accent-forest)]/30 to-transparent" />
          </div>
          <h2 className="mt-4 font-display text-3xl lg:text-4xl font-bold text-[var(--text-primary)]">关键洞察</h2>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {report.conclusions?.map((conclusion, index) => (
            <InsightCard key={conclusion.id} conclusion={conclusion} index={index} />
          ))}
        </section>

        {/* 数据表格部分 */}
        {report.table_data && (
          <section className="mt-20 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-4 mb-8">
              <span className="text-[11px] font-bold text-[var(--accent-sage)] uppercase tracking-[0.2em]">商品详情</span>
              <div className="flex-1 h-px bg-gradient-to-r from-[var(--accent-sage)]/30 to-transparent" />
            </div>
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-[var(--text-primary)] mb-8">商品数据查询</h2>
            <DataTable tableData={report.table_data.data} filters={report.filters} />
          </section>
        )}
      </main>

      <footer className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <Link to="/" className="flex items-center gap-4">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Data Dive</p>
            </Link>
            <p className="text-sm text-[var(--text-secondary)]">生成时间：{formatDate(report.meta?.generated_at)}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Report
