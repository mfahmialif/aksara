import React, { useRef, useEffect } from 'react';
import {
    Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3,
    Quote, Code, List, ListOrdered, Link as LinkIcon, Highlighter, RemoveFormatting
} from 'lucide-react';

interface RichTextEditorProps {
    value?: string;
    content?: string;
    onChange: (value: string) => void;
    editable?: boolean;
    autoFocus?: boolean;
    className?: string;
    editorClassName?: string;
    placeholder?: string;
}

export default function RichTextEditor({
    value,
    content,
    onChange,
    editable = true,
    autoFocus = false,
    className = '',
    editorClassName = '',
    placeholder = 'Ketik teks catatan Anda di sini...',
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const lastEmittedValueRef = useRef<string | null>(null);
    const hasAutoFocusedRef = useRef(false);

    // Support both `value` and `content` prop interchangeably
    const incomingValue = value !== undefined ? value : (content ?? '');

    useEffect(() => {
        if (!autoFocus || !editable || hasAutoFocusedRef.current) return;
        hasAutoFocusedRef.current = true;
        const timer = setTimeout(() => {
            const el = editorRef.current;
            if (!el) return;
            el.focus();
            const selection = window.getSelection();
            if (selection) {
                const range = document.createRange();
                range.selectNodeContents(el);
                range.collapse(false);
                selection.removeAllRanges();
                selection.addRange(range);
            }
        }, 60);
        return () => clearTimeout(timer);
    }, [autoFocus, editable]);

    useEffect(() => {
        if (!editorRef.current) return;
        // Skip DOM updates when the incoming prop merely echoes our own input change
        if (incomingValue === lastEmittedValueRef.current) return;

        const isBlank =
            !incomingValue ||
            incomingValue === '<p></p>' ||
            incomingValue === '<p><br></p>' ||
            incomingValue === '<br>' ||
            incomingValue.replace(/<[^>]*>/g, '').trim().length === 0;

        const targetHtml = isBlank ? '' : incomingValue;
        if (editorRef.current.innerHTML !== targetHtml) {
            editorRef.current.innerHTML = targetHtml;
        }
        lastEmittedValueRef.current = incomingValue;
    }, [incomingValue]);

    const handleInput = () => {
        if (editorRef.current) {
            const html = editorRef.current.innerHTML;
            const text = editorRef.current.innerText?.trim();
            const normalized =
                !text && (!html || html === '<p></p>' || html === '<p><br></p>' || html === '<br>')
                    ? ''
                    : html;
            lastEmittedValueRef.current = normalized;
            onChange(normalized);
        }
    };

    const execCmd = (command: string, arg: string | undefined = undefined) => {
        if (!editable) return;
        document.execCommand(command, false, arg);
        handleInput();
    };

    const setHeading = (level: string) => {
        execCmd('formatBlock', `<${level}>`);
    };

    const addLink = () => {
        const url = prompt('Masukkan tautan URL:');
        if (url) {
            execCmd('createLink', url);
        }
    };

    const applyHighlight = (color: string) => {
        execCmd('hiliteColor', color);
    };

    return (
        <div className={`w-full rounded-xl border-[1.5px] border-neutral-900 bg-white overflow-hidden shadow-[3px_3px_0px_0px_rgba(23,23,23,1)] ${className}`}>
            {/* Toolbar */}
            {editable && (
                <div className="flex flex-wrap items-center gap-1 p-2 bg-[#FAF8F4] border-b border-neutral-200 select-none">
                    <button
                        type="button"
                        onClick={() => execCmd('bold')}
                        className="p-1.5 border border-black bg-white hover:bg-[#FFDC58] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                        title="Tebal (Bold)"
                    >
                        <Bold className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('italic')}
                        className="p-1.5 border border-black bg-white hover:bg-[#FFDC58] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                        title="Miring (Italic)"
                    >
                        <Italic className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('underline')}
                        className="p-1.5 border border-black bg-white hover:bg-[#FFDC58] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                        title="Garis Bawah (Underline)"
                    >
                        <Underline className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('strikeThrough')}
                        className="p-1.5 border border-black bg-white hover:bg-[#FFDC58] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5"
                        title="Coret (Strikethrough)"
                    >
                        <Strikethrough className="w-4 h-4 text-black" />
                    </button>

                    <div className="w-[1px] h-6 bg-black mx-1" />

                    <button
                        type="button"
                        onClick={() => setHeading('h1')}
                        className="p-1.5 border border-black bg-white hover:bg-[#A388EE] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-bold text-xs"
                        title="Heading 1"
                    >
                        H1
                    </button>
                    <button
                        type="button"
                        onClick={() => setHeading('h2')}
                        className="p-1.5 border border-black bg-white hover:bg-[#A388EE] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-bold text-xs"
                        title="Heading 2"
                    >
                        H2
                    </button>
                    <button
                        type="button"
                        onClick={() => setHeading('h3')}
                        className="p-1.5 border border-black bg-white hover:bg-[#A388EE] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-bold text-xs"
                        title="Heading 3"
                    >
                        H3
                    </button>
                    <button
                        type="button"
                        onClick={() => setHeading('p')}
                        className="p-1.5 border border-black bg-white hover:bg-[#A388EE] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] font-bold text-xs"
                        title="Paragraf Biasa"
                    >
                        P
                    </button>

                    <div className="w-[1px] h-6 bg-black mx-1" />

                    <button
                        type="button"
                        onClick={() => execCmd('insertUnorderedList')}
                        className="p-1.5 border border-black bg-white hover:bg-[#7FBC8C] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Bullet List"
                    >
                        <List className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('insertOrderedList')}
                        className="p-1.5 border border-black bg-white hover:bg-[#7FBC8C] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Numbered List"
                    >
                        <ListOrdered className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('formatBlock', '<blockquote>')}
                        className="p-1.5 border border-black bg-white hover:bg-[#7FBC8C] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Kutipan (Blockquote)"
                    >
                        <Quote className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('formatBlock', '<pre>')}
                        className="p-1.5 border border-black bg-white hover:bg-[#7FBC8C] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Code Block"
                    >
                        <Code className="w-4 h-4 text-black" />
                    </button>

                    <div className="w-[1px] h-6 bg-black mx-1" />

                    {/* Contrast Highlights */}
                    <div className="flex items-center gap-1">
                        <Highlighter className="w-3.5 h-3.5 text-neutral-600 mr-0.5" />
                        <button
                            type="button"
                            onClick={() => applyHighlight('#FFDC58')}
                            className="w-5 h-5 bg-[#FFDC58] border border-black hover:scale-110 transition-transform"
                            title="Highlight Kuning Elektrik"
                        />
                        <button
                            type="button"
                            onClick={() => applyHighlight('#FF8FAB')}
                            className="w-5 h-5 bg-[#FF8FAB] border border-black hover:scale-110 transition-transform"
                            title="Highlight Pink Pastel"
                        />
                        <button
                            type="button"
                            onClick={() => applyHighlight('#69D2E7')}
                            className="w-5 h-5 bg-[#69D2E7] border border-black hover:scale-110 transition-transform"
                            title="Highlight Sky Blue"
                        />
                        <button
                            type="button"
                            onClick={() => applyHighlight('#7FBC8C')}
                            className="w-5 h-5 bg-[#7FBC8C] border border-black hover:scale-110 transition-transform"
                            title="Highlight Mint"
                        />
                    </div>

                    <div className="w-[1px] h-6 bg-black mx-1" />

                    <button
                        type="button"
                        onClick={addLink}
                        className="p-1.5 border border-black bg-white hover:bg-[#69D2E7] transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Tambah Link"
                    >
                        <LinkIcon className="w-4 h-4 text-black" />
                    </button>
                    <button
                        type="button"
                        onClick={() => execCmd('removeFormat')}
                        className="p-1.5 border border-black bg-white hover:bg-neutral-200 transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                        title="Hapus Format"
                    >
                        <RemoveFormatting className="w-4 h-4 text-black" />
                    </button>
                </div>
            )}

            {/* Editable Content Area */}
            <div
                ref={editorRef}
                contentEditable={editable}
                onInput={handleInput}
                data-placeholder={placeholder}
                className={`
                    p-4 min-h-[180px] focus:outline-none prose prose-slate max-w-none
                    font-sans text-base leading-relaxed
                    [&>h1]:text-2xl [&>h1]:font-black [&>h1]:mb-3 [&>h1]:font-heading
                    [&>h2]:text-xl [&>h2]:font-bold [&>h2]:mb-2 [&>h2]:font-heading
                    [&>h3]:text-lg [&>h3]:font-bold [&>h3]:mb-1 [&>h3]:font-heading
                    [&>p]:mb-3
                    [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3
                    [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3
                    [&>blockquote]:border-l-4 [&>blockquote]:border-neutral-900 [&>blockquote]:bg-[#FAF8F4] [&>blockquote]:p-3 [&>blockquote]:rounded-r-lg [&>blockquote]:italic [&>blockquote]:mb-3
                    [&>pre]:bg-neutral-900 [&>pre]:text-neutral-100 [&>pre]:p-3 [&>pre]:rounded-lg [&>pre]:overflow-x-auto [&>pre]:mb-3
                    [&>a]:text-blue-700 [&>a]:underline [&>a]:font-bold
                    ${!editable ? 'bg-[#FAF8F4]' : ''}
                    ${editorClassName}
                `}
            />
        </div>
    );
}
