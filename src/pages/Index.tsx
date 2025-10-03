
import React, { useState, useEffect } from 'react';
import { Search, Plus, Sparkles, FileText, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import NotesList from '@/components/NotesList';
import NoteEditor from '@/components/NoteEditor';
import SummaryPanel from '@/components/SummaryPanel';
import ApiKeyInput from '@/components/ApiKeyInput';

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

const Index = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);

  useEffect(() => {
    const savedNotes = localStorage.getItem('ai-notes');
    const savedApiKey = localStorage.getItem('gemini-api-key');

    if (savedNotes) {
      const parsedNotes = JSON.parse(savedNotes).map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt)
      }));
      setNotes(parsedNotes);
      setFilteredNotes(parsedNotes);
    }

    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredNotes(notes);
    } else {
      const filtered = notes.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredNotes(filtered);
    }
  }, [searchQuery, notes]);

  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Untitled Note',
      content: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: []
    };

    setNotes(prev => [newNote, ...prev]);
    setSelectedNote(newNote);
    setIsCreating(true);
  };

  const saveNote = (updatedNote: Note) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === updatedNote.id
          ? { ...updatedNote, updatedAt: new Date() }
          : note
      )
    );
    setSelectedNote(updatedNote);
    setIsCreating(false);
    toast({
      title: "Note saved",
      description: "Your note has been saved successfully.",
    });
  };

  const deleteNote = (noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
    if (selectedNote?.id === noteId) {
      setSelectedNote(null);
    }
    toast({
      title: "Note deleted",
      description: "Your note has been deleted successfully.",
    });
  };

  const handleApiKeySet = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini-api-key', key);
    toast({
      title: "API Key saved",
      description: "Your Gemini API key has been saved locally.",
    });
  };

  const performAISearch = async (query: string) => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please set your Gemini API key to use AI search.",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Search through these notes and find the most relevant ones for the query: "${query}"\n\nNotes:\n${notes.map(note => `Title: ${note.title}\nContent: ${note.content}\n---`).join('\n')}\n\nReturn the note titles that are most relevant, in order of relevance. If no notes are relevant, say "No relevant notes found."`
            }]
          }]
        })
      });

      const data = await response.json();
      const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';

      const relevantTitles = notes.filter(note =>
        aiResponse.toLowerCase().includes(note.title.toLowerCase())
      );

      setFilteredNotes(relevantTitles.length > 0 ? relevantTitles : notes);

      toast({
        title: "AI Search Complete",
        description: `Found ${relevantTitles.length} relevant notes.`,
      });
    } catch (error) {
      console.error('AI search error:', error);
      toast({
        title: "Search Error",
        description: "Failed to perform AI search. Check your API key.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
              <Brain className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AI Notes</h1>
              <p className="text-slate-300">Intelligent note-taking with AI-powered search</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <ApiKeyInput onApiKeySet={handleApiKeySet} currentApiKey={apiKey} />
            <Button
              onClick={createNote}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Note
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 p-6">
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                    <Input
                      placeholder="Search notes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <Button
                    size="sm"
                    onClick={() => performAISearch(searchQuery)}
                    disabled={!searchQuery.trim() || !apiKey}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  >
                    <Sparkles className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Notes ({filteredNotes.length})
                  </h2>
                  {notes.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowSummary(true)}
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      <Sparkles className="h-4 w-4 mr-1" />
                      Summarize All
                    </Button>
                  )}
                </div>

                <NotesList
                  notes={filteredNotes}
                  selectedNote={selectedNote}
                  onSelectNote={setSelectedNote}
                  onDeleteNote={deleteNote}
                />
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {selectedNote || isCreating ? (
              <NoteEditor
                note={selectedNote}
                onSave={saveNote}
                onCancel={() => {
                  setSelectedNote(null);
                  setIsCreating(false);
                }}
                apiKey={apiKey}
              />
            ) : (
              <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="p-6 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                    <FileText className="h-12 w-12 text-purple-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No note selected</h3>
                  <p className="text-slate-400 mb-6">Select a note from the list or create a new one to get started.</p>
                  <Button
                    onClick={createNote}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Note
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {showSummary && (
        <SummaryPanel
          notes={notes}
          apiKey={apiKey}
          onClose={() => setShowSummary(false)}
        />
      )}
    </div>
  );
};

export default Index;
