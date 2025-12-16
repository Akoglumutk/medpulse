"use client";

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import ImageExtension from '@tiptap/extension-image'
import { useEffect, useRef } from 'react'
import { Bold, Italic, List, ListOrdered, Heading1, Heading2, Highlighter, Image as ImageIcon, Download } from 'lucide-react'
import { ReactNode } from 'react';

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  children: ReactNode;
}

interface NoteEditorProps {
  content: string;
}

export default function NoteEditor({ content }: NoteEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Highlight,
      ImageExtension.configure({ inline: true, allowBase64: true }),
    ],
    content: content,
    editorProps: {
      attributes: {
        // Ekranda koyu, kenarlıksız, tam genişlik
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[calc(100vh-200px)]', 
      },
      handlePaste: (view, event) => {
        // ... (Paste mantığı aynı) ...
        const items = Array.from(event.clipboardData?.items || []);
        const item = items.find(item => item.type.indexOf('image') === 0);
        if (item) {
          event.preventDefault();
          const file = item.getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
              const src = e.target?.result as string;
              if (src) {
                const { schema } = view.state;
                const node = schema.nodes.image.create({ src });
                const transaction = view.state.tr.replaceSelectionWith(node);
                view.dispatch(transaction);
              }
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      }
    },
    immediatelyRender: false,
  })

  useEffect(() => {
    if (editor && content && content !== "" && editor.getHTML() !== content) {
         editor.commands.setContent(content);
    }
  }, [content, editor])

  // --- BUKALEMUN PDF KAYDETME ---
  const saveAsPDF = async () => {
    if (!editor) return;
    const html2pdf = (await import('html2pdf.js')).default;
    const element = document.querySelector('.ProseMirror') as HTMLElement;
    if (!element) return;

    // 1. PDF Moduna Geç (Beyaz Arka Plan, Siyah Yazı, Arial)
    element.classList.add('print-mode');

    const opt = {
      margin:       10,
      filename:     `MedPulse-Not-${new Date().toLocaleDateString('tr-TR')}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true }, // backgroundColor vermeye gerek yok, CSS halledecek
      jsPDF:        { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };

    try {
        await html2pdf().set(opt).from(element).save();
    } finally {
        // 2. İş bitince hemen Dark Moda geri dön
        element.classList.remove('print-mode');
    }
  };

  const addImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    // ... (Resim ekleme aynı) ...
    const file = event.target.files?.[0];
    if (file && editor) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        editor.chain().focus().setImage({ src }).run();
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!editor) return null;

  const ToolbarButton = ({ onClick, isActive, children }: ToolbarButtonProps) => (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-all duration-200 ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
          : 'text-slate-400 hover:bg-slate-700 hover:text-white'
      }`}
      type="button"
    >
      {children}
    </button>
  )

  return (
    <div className="flex flex-col h-full bg-[#1e293b] rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
      {/* DARK TOOLBAR */}
      <div className="flex items-center gap-1 p-3 border-b border-slate-700 bg-slate-800/80 backdrop-blur-md flex-wrap sticky top-0 z-20">
         {/* ... (Butonlar aynı) ... */}
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')}><Bold size={18} /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')}><Italic size={18} /></ToolbarButton>
        <div className="w-px h-6 bg-slate-600 mx-2 opacity-50" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive('heading', { level: 1 })}><Heading1 size={18} /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive('heading', { level: 2 })}><Heading2 size={18} /></ToolbarButton>
        <div className="w-px h-6 bg-slate-600 mx-2 opacity-50" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')}><List size={18} /></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive('highlight')}><Highlighter size={18} /></ToolbarButton>
        <div className="w-px h-6 bg-slate-600 mx-2 opacity-50" />
        
        <ToolbarButton onClick={() => fileInputRef.current?.click()}><ImageIcon size={18} /></ToolbarButton>
        <input type="file" ref={fileInputRef} onChange={addImage} className="hidden" accept="image/*" />

        <div className="ml-auto">
            <button 
                onClick={saveAsPDF}
                className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-sm font-medium transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
            >
                <Download size={16} />
                <span>PDF İndir</span>
            </button>
        </div>
      </div>

      {/* EDİTÖR İÇERİĞİ (Arka plan Slate-900) */}
      <div className="flex-1 overflow-y-auto bg-slate-900 cursor-text scroll-smooth px-8" onClick={() => editor.chain().focus().run()}>
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  )
}