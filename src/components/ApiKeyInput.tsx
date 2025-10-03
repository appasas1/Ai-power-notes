
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Key, Settings, X, Check } from 'lucide-react';

interface ApiKeyInputProps {
  onApiKeySet: (apiKey: string) => void;
  currentApiKey: string;
}

const ApiKeyInput: React.FC<ApiKeyInputProps> = ({
  onApiKeySet,
  currentApiKey
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [apiKey, setApiKey] = useState(currentApiKey);

  const handleSave = () => {
    onApiKeySet(apiKey);
    setIsOpen(false);
  };

  const handleClear = () => {
    setApiKey('');
    onApiKeySet('');
    setIsOpen(false);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className={`border-slate-600 ${currentApiKey
            ? 'text-green-400 border-green-500'
            : 'text-slate-300 hover:bg-slate-700'
          }`}
      >
        <Key className="h-4 w-4 mr-2" />
        {currentApiKey ? 'API Key Set' : 'Set API Key'}
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="bg-slate-800 border-slate-700 w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-purple-400" />
                  <h3 className="text-lg font-semibold text-white">
                    Gemini API Key
                  </h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-400 mb-3">
                    Enter your Google Gemini API key to enable AI-powered features like search and summarization.
                  </p>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-purple-400 hover:text-purple-300 underline"
                  >
                    Get your API key from Google AI Studio →
                  </a>
                </div>

                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Gemini API key..."
                  className="bg-slate-700 border-slate-600 text-white"
                />

                <div className="flex space-x-2">
                  <Button
                    onClick={handleSave}
                    disabled={!apiKey.trim()}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Save Key
                  </Button>

                  {currentApiKey && (
                    <Button
                      variant="outline"
                      onClick={handleClear}
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      Clear
                    </Button>
                  )}
                </div>

                <div className="text-xs text-slate-500">
                  Your API key is stored locally in your browser and never sent to our servers.
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
};

export default ApiKeyInput;
