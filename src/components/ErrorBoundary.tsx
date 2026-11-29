import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra sự cố hiển thị tạm thời.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ENGLISH SPEAKING SMART ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6">
          <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <AlertTriangle className="mx-auto mb-3 h-12 w-12 text-amber-600" />
            <h1 className="text-2xl font-bold text-[#162C53]">Ứng dụng gặp sự cố hiển thị</h1>
            <p className="mt-2 text-base text-slate-600">
              Dữ liệu học liệu và danh sách lớp của bạn trong bộ nhớ cục bộ vẫn hoàn toàn an toàn.
            </p>
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#162C53] px-5 py-2.5 text-base font-semibold text-white hover:bg-slate-800"
            >
              <RotateCcw className="h-5 w-5" /> Tải lại ứng dụng
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
