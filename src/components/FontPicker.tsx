import React, { useMemo, useState, useRef, useEffect } from 'react';

interface FontPickerProps {
  value: string;
  fonts: string[];
  onChange: (fontFamily: string) => void;
}

export const FontPicker: React.FC<FontPickerProps> = ({
  value,
  fonts,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return fonts;
    return fonts.filter((f) => f.toLowerCase().includes(q));
  }, [fonts, query]);

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      {/* Authentic Win32 ComboBox: Sunken field + Raised 16px drop button inside */}
      <div
        className="win-sunken"
        onClick={() => setOpen((o) => !o)}
        style={{
          height: 23,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '2px 2px 2px 6px',
          cursor: 'default',
        }}
        title={`System Font: ${value}`}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontFamily: `"${value}", Tahoma, sans-serif`,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {value}
        </span>
        <button
          type="button"
          className="win-raised"
          tabIndex={-1}
          style={{
            width: 17,
            height: 19,
            border: 'none',
            padding: 0,
            fontSize: 8,
            color: 'var(--win-text)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          ▼
        </button>
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 21,
            left: 0,
            right: 0,
            background: 'var(--win-window)',
            border: '1px solid #000000',
            zIndex: 600,
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 230,
            boxShadow: '2px 2px 0 rgba(0,0,0,0.35)',
          }}
        >
          <div
            style={{
              padding: 2,
              background: 'var(--win-face)',
              borderBottom: '1px solid var(--bevel-dark-inner)',
            }}
          >
            <input
              autoFocus
              className="input"
              placeholder={`Filter ${fonts.length} system fonts...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 6, color: 'var(--win-text-muted)' }}>
                <div>No matching installed font.</div>
                {query.trim() && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ marginTop: 4, width: '100%' }}
                    onClick={() => {
                      onChange(query.trim());
                      setOpen(false);
                    }}
                  >
                    Use "{query.trim()}"
                  </button>
                )}
              </div>
            ) : (
              filtered.map((f) => {
                const active = f === value;
                return (
                  <div
                    key={f}
                    onClick={() => {
                      onChange(f);
                      setOpen(false);
                      setQuery('');
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--win-highlight)';
                      e.currentTarget.style.color = 'var(--win-highlight-text)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = active
                        ? 'var(--win-highlight)'
                        : 'transparent';
                      e.currentTarget.style.color = active
                        ? 'var(--win-highlight-text)'
                        : 'var(--win-text)';
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 6px',
                      background: active
                        ? 'var(--win-highlight)'
                        : 'transparent',
                      color: active
                        ? 'var(--win-highlight-text)'
                        : 'var(--win-text)',
                      cursor: 'default',
                      fontSize: 11,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: `"${f}", Tahoma, sans-serif`,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {f}
                    </span>
                    <span
                      style={{
                        fontFamily: `"${f}", Tahoma, sans-serif`,
                        fontSize: 10,
                        opacity: 0.8,
                        marginLeft: 6,
                        flexShrink: 0,
                      }}
                    >
                      120
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
