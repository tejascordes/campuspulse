import { useState, useRef, useEffect } from 'react'
import { SlidersHorizontal, ChevronDown, Check, X } from 'lucide-react'

export const AVAILABLE_TAGS = [
  'All',
  'Tech',
  'Non-Tech',
  'Hackathon',
  'Prize Pool',
  'Certificate',
  'Refreshments',
  'Overnight',
  'Cultural',
  'Workshop',
  'Free Entry',
]

export default function FilterPills({ active, onChange }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const isFiltered = active && active !== 'All'

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        padding: '10px 0',
        backgroundColor: '#FFFFFF',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            borderRadius: '9999px',
            border: isFiltered || open ? '1.5px solid #222222' : '1px solid #DDDDDD',
            backgroundColor: isFiltered ? '#222222' : '#FFFFFF',
            color: isFiltered ? '#FFFFFF' : '#222222',
            fontSize: 12.5,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            transition: 'all 0.15s ease',
          }}
        >
          <SlidersHorizontal size={13} style={{ color: isFiltered ? '#FF385C' : '#717171' }} />
          <span>Filters</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '1px 8px',
              borderRadius: '9999px',
              backgroundColor: isFiltered ? 'rgba(255,255,255,0.16)' : '#F3F4F6',
              color: isFiltered ? '#FFFFFF' : '#4B5563',
            }}
          >
            {active || 'All'}
          </span>
          <ChevronDown
            size={14}
            style={{
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.18s ease',
              opacity: 0.85,
            }}
          />
        </button>

        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              onChange('All')
              setOpen(false)
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 10px',
              borderRadius: '9999px',
              border: '1px solid #FECDD3',
              backgroundColor: '#FFF5F5',
              color: '#FF385C',
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <X size={12} />
            <span>Clear</span>
          </button>
        )}
      </div>

      <span style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500 }}>
        {AVAILABLE_TAGS.length - 1} categories
      </span>

      {/* Dropdown Menu */}
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            width: 'min(340px, calc(100vw - 32px))',
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #DDDDDD',
            boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
            padding: 10,
            zIndex: 60,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 6px 8px',
              borderBottom: '1px solid #F3F4F6',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 800, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Filter by Tag
            </span>
            {isFiltered && (
              <button
                type="button"
                onClick={() => {
                  onChange('All')
                  setOpen(false)
                }}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#FF385C',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Reset to All
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {AVAILABLE_TAGS.map((cat) => {
              const isActive = (active || 'All') === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onChange(cat)
                    setOpen(false)
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: isActive ? '1.5px solid #222222' : '1px solid #E5E7EB',
                    backgroundColor: isActive ? '#222222' : '#FFFFFF',
                    color: isActive ? '#FFFFFF' : '#222222',
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.12s ease',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat}
                  </span>
                  {isActive && <Check size={13} style={{ color: '#FF385C', flexShrink: 0 }} />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
