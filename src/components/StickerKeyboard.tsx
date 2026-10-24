import { useState } from 'react';
import { Smile, Sticker } from 'lucide-react';

const EMOJIS = [
  '😀', '😅', '😂', '🥹', '😍', '🥰', '😘', '😗', '🤗', '🤔', '😴', '🙃',
  '😇', '🥳', '😭', '😡', '🫣', '🫶', '👍', '👎', '👏', '🙏', '💪', '🤝',
  '👀', '🥺', '😔', '😌', '🤩', '😉', '🤭', '🫢',
];

const STICKERS = [
  '🌹', '😘', '💋', '🥰', '😍', '🤗', '🫶', '💝', '💌', '🌙', '✨', '💫',
  '🧸', '🐻', '🐼', '🐰', '💍', '👑', '🎂', '🥂', '🎈', '🎵', '⭐', '❤️',
  '💕', '🔥', '🌸', '🌈', '🍫', '🌷', '🦋', '🌞',
];

interface StickerKeyboardProps {
  onPickEmoji: (emoji: string) => void;
  onSendSticker: (sticker: string) => void;
}

/** Emoji + sticker keyboard shown in the proposal room chat. */
export const StickerKeyboard = ({ onPickEmoji, onSendSticker }: StickerKeyboardProps) => {
  const [tab, setTab] = useState<'emoji' | 'stickers'>('emoji');
  const items = tab === 'emoji' ? EMOJIS : STICKERS;

  return (
    <div className="border-t border-border/50 bg-muted/30 backdrop-blur-sm flex-shrink-0 animate-fade-in">
      <div className="flex items-center gap-2 px-3 pt-2">
        <button
          onClick={() => setTab('emoji')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            tab === 'emoji' ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          <Smile className="h-3.5 w-3.5" />
          Emoji
        </button>
        <button
          onClick={() => setTab('stickers')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            tab === 'stickers' ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          <Sticker className="h-3.5 w-3.5" />
          Stickers
        </button>
      </div>
      <div className="max-h-36 overflow-y-auto p-2 grid grid-cols-8 sm:grid-cols-10 gap-1">
        {items.map((item) => (
          <button
            key={item}
            onClick={() => (tab === 'emoji' ? onPickEmoji(item) : onSendSticker(item))}
            className={`hover:scale-125 transition-transform p-1 ${
              tab === 'emoji' ? 'text-xl' : 'text-2xl'
            }`}
            title={tab === 'stickers' ? 'Send as sticker' : 'Add to message'}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};
