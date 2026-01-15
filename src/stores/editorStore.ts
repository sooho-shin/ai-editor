import { create } from 'zustand';

interface EditorState {
    content: string;
    isLoading: boolean;
    error: string | null;
    setContent: (content: string) => void;
    setLoading: (isLoading: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    content: '',
    isLoading: false,
    error: null,
    setContent: (content) => set({ content }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    reset: () => set({ content: '', isLoading: false, error: null }),
}));
