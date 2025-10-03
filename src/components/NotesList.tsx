
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Calendar } from 'lucide-react';
import { Note } from '@/pages/Index';

interface NotesListProps {
  notes: Note[];
  selectedNote: Note | null;
  onSelectNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

const NotesList: React.FC<NotesListProps> = ({
  notes,
  selectedNote,
  onSelectNote,
  onDeleteNote
}) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const truncateContent = (content: string, maxLength: number = 100) => {
    return content.length > maxLength ? content.substring(0, maxLength) + '...' : content;
  };

  if (notes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-400">No notes found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto">
      {notes.map((note) => (
        <Card
          key={note.id}
          className={`cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
            selectedNote?.id === note.id
              ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500'
              : 'bg-slate-700/50 border-slate-600 hover:bg-slate-700'
          }`}
          onClick={() => onSelectNote(note)}
        >
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-white truncate flex-1 mr-2">
                {note.title}
              </h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteNote(note.id);
                }}
                className="text-slate-400 hover:text-red-400 hover:bg-red-400/10 h-8 w-8 p-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            
            {note.content && (
              <p className="text-slate-300 text-sm mb-3 leading-relaxed">
                {truncateContent(note.content)}
              </p>
            )}
            
            <div className="flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center">
                <Calendar className="h-3 w-3 mr-1" />
                {formatDate(note.updatedAt)}
              </div>
              
              {note.tags.length > 0 && (
                <div className="flex space-x-1">
                  {note.tags.slice(0, 2).map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                  {note.tags.length > 2 && (
                    <span className="text-slate-400">+{note.tags.length - 2}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default NotesList;
