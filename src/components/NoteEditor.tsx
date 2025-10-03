
import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Save, X, Sparkles, Tag, Plus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Note } from '@/pages/Index';

interface NoteEditorProps {
  note: Note | null;
  onSave: (note: Note) => void;
  onCancel: () => void;
  apiKey: string;
}

const NoteEditor: React.FC<NoteEditorProps> = ({
  note,
  onSave,
  onCancel,
  apiKey
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
    }
  }, [note]);

  const handleSave = () => {
    if (!note) return;

    const updatedNote: Note = {
      ...note,
      title: title.trim() || 'Untitled Note',
      content,
      tags,
      updatedAt: new Date()
    };

    onSave(updatedNote);
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const generateSummary = async () => {
    if (!apiKey || !content.trim()) {
      toast({
        title: "Cannot generate summary",
        description: "Please add content and ensure API key is set.",
        variant: "destructive"
      });
      return;
    }

    setIsGeneratingSummary(true);

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Please provide a concise summary of the following note content:\n\n${content}\n\nSummary:`
            }]
          }]
        })
      });

      const data = await response.json();
      const summary = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not generate summary';
      
      setContent(content + '\n\n**AI Summary:**\n' + summary);
      
      toast({
        title: "Summary generated",
        description: "AI summary has been added to your note.",
      });
    } catch (error) {
      console.error('Summary generation error:', error);
      toast({
        title: "Error",
        description: "Failed to generate summary. Check your API key.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  if (!note) return null;

  return (
    <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1 mr-4">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="text-xl font-semibold bg-transparent border-none p-0 text-white placeholder-slate-400 focus:ring-0"
            />
          </div>
          
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={generateSummary}
              disabled={!apiKey || !content.trim() || isGeneratingSummary}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Sparkles className="h-4 w-4 mr-1" />
              {isGeneratingSummary ? 'Generating...' : 'AI Summary'}
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={onCancel}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </Button>
            
            <Button
              size="sm"
              onClick={handleSave}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6">
          <div className="flex items-center mb-3">
            <Tag className="h-4 w-4 text-slate-400 mr-2" />
            <span className="text-sm text-slate-400">Tags</span>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 cursor-pointer"
                onClick={() => removeTag(tag)}
              >
                {tag} <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
          
          <div className="flex space-x-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTag()}
              placeholder="Add a tag..."
              className="bg-slate-700 border-slate-600 text-white text-sm"
            />
            <Button
              size="sm"
              onClick={addTag}
              disabled={!newTag.trim()}
              className="bg-slate-600 hover:bg-slate-500"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start writing your note..."
            className="min-h-[400px] bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 resize-none"
          />
        </div>

        {/* Footer */}
        <div className="mt-4 text-xs text-slate-400 flex justify-between">
          <span>Last updated: {note.updatedAt.toLocaleString()}</span>
          <span>{content.length} characters</span>
        </div>
      </div>
    </Card>
  );
};

export default NoteEditor;
