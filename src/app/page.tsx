'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { FileText, Download, Copy, Trash2 } from 'lucide-react';
import PromptInput from '@/components/PromptInput';
import { useEditorStore } from '@/stores/editorStore';

// TipTap은 SSR을 지원하지 않으므로 dynamic import 필요
const TiptapEditor = dynamic(
  () => import('@/components/Editor/TiptapEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="editor-skeleton">
        <div className="skeleton-toolbar"></div>
        <div className="skeleton-content">
          <div className="skeleton-line"></div>
          <div className="skeleton-line short"></div>
          <div className="skeleton-line"></div>
        </div>
      </div>
    )
  }
);

export default function EditorPage() {
  const { content, setContent, isLoading, setLoading, setError } = useEditorStore();
  const [lastPrompt, setLastPrompt] = useState('');

  const handleGenerate = async (prompt: string) => {
    setLoading(true);
    setError(null);
    setLastPrompt(prompt);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '생성 중 오류가 발생했습니다.');
      }

      setContent(data.content);
      toast.success('블로그 글이 성공적으로 생성되었습니다!', {
        description: `${data.images?.length || 0}개의 이미지가 포함되었습니다.`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      setError(message);
      toast.error('생성 실패', { description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyHTML = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    toast.success('HTML이 클립보드에 복사되었습니다!');
  };

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blog-post-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('HTML 파일이 다운로드되었습니다!');
  };

  const handleClear = () => {
    if (content && !confirm('작성 중인 내용을 모두 삭제하시겠습니까?')) return;
    setContent('');
    toast.info('에디터가 초기화되었습니다.');
  };

  return (
    <div className="editor-page">
      <header className="page-header">
        <div className="header-content">
          <div className="logo">
            <FileText size={32} />
            <h1>AI Blog Editor</h1>
          </div>
          <p className="tagline">AI로 블로그 콘텐츠를 쉽고 빠르게 생성하세요</p>
        </div>
      </header>

      <main className="page-main">
        <PromptInput onGenerate={handleGenerate} isLoading={isLoading} />

        <section className="editor-section">
          <div className="editor-header">
            <h3>
              <FileText size={20} />
              에디터
              {lastPrompt && <span className="last-prompt">"{lastPrompt}"</span>}
            </h3>
            <div className="editor-actions">
              <button
                onClick={handleCopyHTML}
                disabled={!content}
                className="action-btn"
                title="HTML 복사"
              >
                <Copy size={18} />
                <span>복사</span>
              </button>
              <button
                onClick={handleDownload}
                disabled={!content}
                className="action-btn"
                title="HTML 다운로드"
              >
                <Download size={18} />
                <span>다운로드</span>
              </button>
              <button
                onClick={handleClear}
                disabled={!content}
                className="action-btn danger"
                title="초기화"
              >
                <Trash2 size={18} />
                <span>초기화</span>
              </button>
            </div>
          </div>

          <TiptapEditor
            content={content}
            onChange={setContent}
            editable={!isLoading}
          />
        </section>
      </main>

      <footer className="page-footer">
        <p>Powered by GPT-4 & DALL-E 3 • Built with Next.js & TipTap</p>
      </footer>
    </div>
  );
}
