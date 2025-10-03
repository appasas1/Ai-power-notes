
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Sparkles, FileText, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Note } from '@/pages/Index';

interface SummaryPanelProps {
  notes: Note[];
  apiKey: string;
  onClose: () => void;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({
  notes,
  apiKey,
  onClose
}) => {
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSummary = async () => {
    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please set your Gemini API key to generate summaries.",
        variant: "destructive"
      });
      return;
    }

    if (notes.length === 0) {
      toast({
        title: "No notes to summarize",
        description: "Create some notes first to generate a summary.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const allNotesContent = notes.map(note =>
        `Title: ${note.title}\nContent: ${note.content}\nTags: ${note.tags.join(', ')}\n---`
      ).join('\n\n');

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Please provide a comprehensive summary of all these notes. Identify key themes, important points, and connections between different notes. Organize the summary in a clear, structured way:\n\n${allNotesContent}\n\nSummary:`
            }]
          }]
        })
      });

      const data = await response.json();
      const generatedSummary = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not generate summary';

      setSummary(generatedSummary);

      toast({
        title: "Summary generated",
        description: "Your notes summary has been generated successfully.",
      });
    } catch (error) {
      console.error('Summary generation error:', error);
      toast({
        title: "Error",
        description: "Failed to generate summary. Check your API key.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  React.useEffect(() => {
    generateSummary();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="bg-slate-800 border-slate-700 w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">AI Summary</h2>
                <p className="text-slate-400 text-sm">
                  Comprehensive summary of {notes.length} notes
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="max-h-[70vh] overflow-y-auto">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-purple-500 mb-4" />
                <p className="text-slate-400">Generating comprehensive summary...</p>
              </div>
            ) : summary ? (
              <div className="prose prose-invert max-w-none">
                <div className="bg-slate-700/50 rounded-lg p-6 whitespace-pre-wrap text-slate-200 leading-relaxed">
                  {summary}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-400">No summary available</p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700 flex justify-between items-center">
            <div className="text-sm text-slate-400">
              Summary generated from {notes.length} notes
            </div>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={generateSummary}
                disabled={isGenerating}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                Regenerate
              </Button>

              <Button
                onClick={onClose}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SummaryPanel;
