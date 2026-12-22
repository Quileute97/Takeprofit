import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg = error instanceof Error ? error.message : String(error);
    return { hasError: true, errorMessage: msg };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('[TAKEPROFIT ErrorBoundary]', error, info.componentStack);
  }

  private handleReload = () => {
    try {
      sessionStorage.removeItem('tp_chunk_reload_ts');
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set('_r', String(Date.now()));
    window.location.replace(url.toString());
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#06070b',
            color: '#f4f5f8',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              width: '100%',
              padding: '28px',
              borderRadius: '22px',
              background: '#10131a',
              border: '1px solid rgba(255,255,255,0.12)',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#7cc8ff',
                textTransform: 'uppercase',
              }}
            >
              TAKEPROFIT.CLOUD
            </p>
            <h1 style={{ margin: '10px 0 8px', fontSize: '20px', fontWeight: 700 }}>
              Phiên bản website vừa được cập nhật
            </h1>
            <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#a3a8b8', lineHeight: 1.6 }}>
              Trình duyệt đang giữ bộ nhớ đệm cũ. Nhấn nút bên dưới để tải lại phiên bản mới nhất.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              style={{
                cursor: 'pointer',
                border: 'none',
                borderRadius: '999px',
                padding: '11px 22px',
                fontSize: '14px',
                fontWeight: 700,
                background: '#ffffff',
                color: '#06070b',
              }}
            >
              Tải lại trang ngay ↻
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
