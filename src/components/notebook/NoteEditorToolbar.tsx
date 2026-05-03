import type { Editor } from '@tiptap/react';

interface Props {
  editor: Editor;
}

interface Btn {
  label: string;
  title: string;
  action: () => void;
  active: boolean;
}

export function NoteEditorToolbar({ editor }: Props) {
  const groups: Btn[][] = [
    [
      {
        label: 'B',
        title: 'Bold',
        action: () => editor.chain().focus().toggleBold().run(),
        active: editor.isActive('bold'),
      },
      {
        label: 'I',
        title: 'Italic',
        action: () => editor.chain().focus().toggleItalic().run(),
        active: editor.isActive('italic'),
      },
      {
        label: 'S',
        title: 'Strike',
        action: () => editor.chain().focus().toggleStrike().run(),
        active: editor.isActive('strike'),
      },
      {
        label: '</>',
        title: 'Inline code',
        action: () => editor.chain().focus().toggleCode().run(),
        active: editor.isActive('code'),
      },
    ],
    [
      {
        label: 'H1',
        title: 'Heading 1',
        action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        active: editor.isActive('heading', { level: 1 }),
      },
      {
        label: 'H2',
        title: 'Heading 2',
        action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        active: editor.isActive('heading', { level: 2 }),
      },
      {
        label: 'H3',
        title: 'Heading 3',
        action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        active: editor.isActive('heading', { level: 3 }),
      },
    ],
    [
      {
        label: '• List',
        title: 'Bullet list',
        action: () => editor.chain().focus().toggleBulletList().run(),
        active: editor.isActive('bulletList'),
      },
      {
        label: '1. List',
        title: 'Ordered list',
        action: () => editor.chain().focus().toggleOrderedList().run(),
        active: editor.isActive('orderedList'),
      },
      {
        label: '☐ Task',
        title: 'Task list',
        action: () => editor.chain().focus().toggleTaskList().run(),
        active: editor.isActive('taskList'),
      },
    ],
    [
      {
        label: '↩',
        title: 'Undo',
        action: () => editor.chain().focus().undo().run(),
        active: false,
      },
      {
        label: '↪',
        title: 'Redo',
        action: () => editor.chain().focus().redo().run(),
        active: false,
      },
    ],
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 px-5 py-2 border-b bg-gray-50/80">
      {groups.map((group, gi) => (
        <span key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <span className="w-px h-4 bg-gray-200 mx-1" />}
          {group.map(btn => (
            <button
              key={btn.label}
              title={btn.title}
              onClick={btn.action}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                btn.active
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </span>
      ))}
    </div>
  );
}
