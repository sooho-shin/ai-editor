'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect } from 'react';
import Toolbar from './Toolbar';

interface TiptapEditorProps {
    content: string;
    onChange?: (content: string) => void;
    editable?: boolean;
}

export default function TiptapEditor({
    content,
    onChange,
    editable = true
}: TiptapEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'editor-image',
                },
            }),
            Placeholder.configure({
                placeholder: 'AI가 생성한 콘텐츠가 여기에 표시됩니다...',
            }),
        ],
        content: content,
        editable: editable,
        onUpdate: ({ editor }) => {
            onChange?.(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'prose prose-lg max-w-none focus:outline-none min-h-[500px] p-6',
            },
        },
        immediatelyRender: false,
    });

    // content가 외부에서 변경되면 에디터 업데이트
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content);
        }
    }, [content, editor]);

    if (!editor) {
        return (
            <div className="editor-skeleton">
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
                <div className="skeleton-line"></div>
            </div>
        );
    }

    return (
        <div className="tiptap-editor">
            <Toolbar editor={editor} />
            <div className="editor-content-wrapper">
                <EditorContent editor={editor} />
            </div>
        </div>
    );
}
