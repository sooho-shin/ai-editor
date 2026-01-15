'use client';

import { useState } from 'react';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';

interface PromptInputProps {
    onGenerate: (prompt: string) => Promise<void>;
    isLoading: boolean;
}

const EXAMPLE_PROMPTS = [
    '성형외과에서 진료 잘 받는 법 블로그 포스팅 글',
    '초보자를 위한 주식 투자 시작 가이드',
    '건강한 아침 습관 만들기 5가지 팁',
    '재택근무 생산성 높이는 방법',
    '여행 짐 싸기 체크리스트 완벽 가이드',
];

export default function PromptInput({ onGenerate, isLoading }: PromptInputProps) {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;
        await onGenerate(prompt);
    };

    const handleExampleClick = (example: string) => {
        setPrompt(example);
    };

    return (
        <div className="prompt-section">
            <div className="prompt-header">
                <div className="prompt-icon">
                    <Sparkles size={24} />
                </div>
                <div>
                    <h2>AI 블로그 글 생성</h2>
                    <p>원하는 주제를 입력하면 AI가 블로그 글과 이미지를 자동으로 생성합니다</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="prompt-form">
                <div className="prompt-input-wrapper">
                    <Wand2 className="prompt-input-icon" size={20} />
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="예: 성형외과에서 진료 잘 받는 법 블로그 포스팅 글 하나 만들어줘"
                        className="prompt-input"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        className="prompt-submit"
                        disabled={!prompt.trim() || isLoading}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="animate-spin" size={20} />
                                생성 중...
                            </>
                        ) : (
                            <>
                                <Sparkles size={20} />
                                생성하기
                            </>
                        )}
                    </button>
                </div>
            </form>

            <div className="prompt-examples">
                <span className="examples-label">예시:</span>
                <div className="examples-list">
                    {EXAMPLE_PROMPTS.map((example, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => handleExampleClick(example)}
                            className="example-chip"
                            disabled={isLoading}
                        >
                            {example}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading && (
                <div className="loading-indicator">
                    <div className="loading-progress">
                        <div className="loading-bar"></div>
                    </div>
                    <p>AI가 열심히 글을 작성하고 있어요... 이미지 생성까지 약 30초~1분 정도 소요됩니다.</p>
                </div>
            )}
        </div>
    );
}
