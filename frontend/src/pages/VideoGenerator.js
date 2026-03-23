import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Card, CardContent } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { 
  Video, 
  Loader2, 
  Sparkles,
  Download,
  RefreshCw,
  Upload,
  X,
  Clock,
  Maximize2,
  Key,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

const VIDEO_MODELS = [
  { id: 'sora-2', name: 'Sora 2', provider: 'openai', description: 'OpenAI video generation' },
  { id: 'sora-2-pro', name: 'Sora 2 Pro', provider: 'openai', description: 'Higher quality, longer generation' },
  { id: 'seedance-2.0', name: 'Seedance 2.0', provider: 'seedance', description: 'ByteDance multimodal video (requires API key)' },
];

const VIDEO_SIZES = [
  { id: '1280x720', name: 'HD (1280x720)', aspect: '16:9' },
  { id: '1792x1024', name: 'Widescreen (1792x1024)', aspect: '16:9' },
  { id: '1024x1792', name: 'Portrait (1024x1792)', aspect: '9:16' },
  { id: '1024x1024', name: 'Square (1024x1024)', aspect: '1:1' },
];

const VIDEO_DURATIONS = [
  { id: 4, name: '4 seconds' },
  { id: 8, name: '8 seconds' },
  { id: 12, name: '12 seconds' },
];

const VideoGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('sora-2');
  const [size, setSize] = useState('1280x720');
  const [duration, setDuration] = useState(4);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [selectedCharacter, setSelectedCharacter] = useState('');
  const [referenceImage, setReferenceImage] = useState(null);
  const [referencePreview, setReferencePreview] = useState(null);
  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [useOwnKey, setUseOwnKey] = useState(false);

  useEffect(() => {
    loadCharacters();
    loadSettings();
  }, []);

  const loadCharacters = async () => {
    try {
      const data = await api.getCharacters();
      setCharacters(data);
    } catch (error) {
      console.error('Failed to load characters');
    }
  };

  const loadSettings = async () => {
    setSettingsLoading(true);
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleReferenceUpload = (file) => {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setReferencePreview(e.target.result);
      const base64 = e.target.result.split(',')[1];
      setReferenceImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const removeReference = () => {
    setReferenceImage(null);
    setReferencePreview(null);
  };

  const hasApiKeyForProvider = (provider) => {
    if (!settings) return false;
    if (provider === 'openai') return settings.has_openai_key;
    if (provider === 'seedance') return settings.has_seedance_key;
    return false;
  };

  const canUseOwnKey = () => {
    const selectedModel = VIDEO_MODELS.find(m => m.id === model);
    if (!selectedModel) return false;
    return hasApiKeyForProvider(selectedModel.provider);
  };

  const requiresOwnKey = () => {
    const selectedModel = VIDEO_MODELS.find(m => m.id === model);
    return selectedModel?.provider === 'seedance';
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    if (requiresOwnKey() && !settings?.has_seedance_key) {
      toast.error('Seedance 2.0 requires your own API key. Please add it in Settings.');
      return;
    }

    if (useOwnKey && !canUseOwnKey()) {
      toast.error('Please add your API key in Settings first');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const selectedModel = VIDEO_MODELS.find(m => m.id === model);
      const data = await api.generateVideo({
        prompt,
        model,
        provider: selectedModel?.provider || 'openai',
        character_id: selectedCharacter || undefined,
        reference_image: referenceImage || undefined,
        duration,
        size,
        use_own_key: useOwnKey || requiresOwnKey()
      });
      setResult(data);
      
      if (data.status === 'completed') {
        toast.success('Video generated!');
      } else if (data.status === 'pending') {
        toast.info('Video generation started - check back soon');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = () => {
    if (!result?.result_url) return;
    
    window.open(api.getFileUrl(result.result_url), '_blank');
  };

  const selectedModelInfo = VIDEO_MODELS.find(m => m.id === model);

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sora text-3xl font-bold text-white mb-2">Video Studio</h1>
        <p className="text-zinc-400">
          Generate videos with Sora 2 and Seedance 2.0 - describe your scene and bring it to life
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings Panel */}
        <div className="space-y-6">
          {/* Model Selection */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label className="form-label">AI Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white" data-testid="video-model-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {VIDEO_MODELS.map((m) => (
                      <SelectItem 
                        key={m.id} 
                        value={m.id}
                        className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                      >
                        <div className="flex items-center gap-2">
                          <span>{m.name}</span>
                          <span className="text-xs text-zinc-500">({m.provider})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedModelInfo && (
                  <p className="text-xs text-zinc-500">{selectedModelInfo.description}</p>
                )}
              </div>

              {/* API Key Selection */}
              <div className="space-y-2 p-4 bg-zinc-800/30 rounded-lg border border-zinc-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-zinc-400" />
                    <Label className="text-sm text-zinc-300">Use My API Key</Label>
                  </div>
                  {settingsLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-500" />
                  ) : (
                    <Switch 
                      checked={useOwnKey || requiresOwnKey()}
                      onCheckedChange={setUseOwnKey}
                      disabled={!canUseOwnKey() || requiresOwnKey()}
                      data-testid="use-own-key-switch"
                    />
                  )}
                </div>
                {settingsLoading ? (
                  <p className="text-xs text-zinc-500">Loading settings...</p>
                ) : requiresOwnKey() ? (
                  settings?.has_seedance_key ? (
                    <p className="text-xs text-green-400">Using your Seedance API key</p>
                  ) : (
                    <p className="text-xs text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Seedance 2.0 requires your API key - add it in Settings
                    </p>
                  )
                ) : canUseOwnKey() ? (
                  useOwnKey ? (
                    <p className="text-xs text-green-400">Using your {selectedModelInfo?.provider} API key</p>
                  ) : (
                    <p className="text-xs text-zinc-500">Using platform key (credits will be used)</p>
                  )
                ) : (
                  <p className="text-xs text-zinc-500">Using platform key (credits will be used)</p>
                )}
              </div>

              {/* Video Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="form-label flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" />
                    Size
                  </Label>
                  <Select value={size} onValueChange={setSize}>
                    <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      {VIDEO_SIZES.map((s) => (
                        <SelectItem 
                          key={s.id} 
                          value={s.id}
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        >
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="form-label flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Duration
                  </Label>
                  <Select value={String(duration)} onValueChange={(v) => setDuration(Number(v))}>
                    <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      {VIDEO_DURATIONS.map((d) => (
                        <SelectItem 
                          key={d.id} 
                          value={String(d.id)}
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        >
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Character Selection */}
              {characters.length > 0 && (
                <div className="space-y-2">
                  <Label className="form-label">Character (Optional)</Label>
                  <Select value={selectedCharacter} onValueChange={setSelectedCharacter}>
                    <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white">
                      <SelectValue placeholder="Select a character" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="" className="text-zinc-300">None</SelectItem>
                      {characters.map((c) => (
                        <SelectItem 
                          key={c.character_id} 
                          value={c.character_id}
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        >
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reference Image */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-6">
              <Label className="form-label mb-3 block">Reference Image (Optional)</Label>
              <p className="text-xs text-zinc-500 mb-3">
                Upload an image to guide the video generation
              </p>
              {referencePreview ? (
                <div className="relative inline-block">
                  <img 
                    src={referencePreview}
                    alt="Reference"
                    className="max-h-40 rounded-lg"
                  />
                  <button
                    onClick={removeReference}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-zinc-700 rounded-xl p-6 text-center cursor-pointer hover:border-zinc-600 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleReferenceUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <Upload className="w-6 h-6 text-zinc-500 mx-auto mb-2" />
                  <p className="text-sm text-zinc-400">Upload reference image</p>
                </label>
              )}
            </CardContent>
          </Card>

          {/* Prompt */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="p-6">
              <Label htmlFor="prompt" className="form-label">Prompt</Label>
              <Textarea
                id="prompt"
                placeholder="Describe the video scene you want to create..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="bg-zinc-800/50 border-zinc-700 text-white min-h-[150px] mt-2"
                data-testid="video-prompt-input"
              />
              <p className="text-xs text-zinc-500 mt-2">
                Tip: Describe movement, camera angles, and scene transitions
              </p>
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Button 
            onClick={handleGenerate}
            disabled={loading || !prompt.trim() || (requiresOwnKey() && !settings?.has_seedance_key)}
            className="w-full bg-white text-black hover:bg-gray-200 h-12"
            data-testid="generate-video-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating... (this may take several minutes)
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Video
              </>
            )}
          </Button>
        </div>

        {/* Result Panel */}
        <div>
          <Card className="bg-zinc-900/50 border-zinc-800 sticky top-8">
            <CardContent className="p-6">
              {loading ? (
                <div className="aspect-video flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-zinc-800 flex items-center justify-center mb-4 animate-pulse">
                    <Sparkles className="w-10 h-10 text-electric-purple" />
                  </div>
                  <p className="text-zinc-400">Generating your video...</p>
                  <p className="text-xs text-zinc-600 mt-2">This may take 2-10 minutes depending on settings</p>
                </div>
              ) : result?.status === 'completed' && result?.result_url ? (
                <div className="space-y-4">
                  <div className="relative group aspect-video bg-black rounded-xl overflow-hidden">
                    <video 
                      src={api.getFileUrl(result.result_url)}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={downloadVideo}
                      variant="outline"
                      className="flex-1 border-zinc-700"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button 
                      onClick={handleGenerate}
                      variant="outline"
                      className="flex-1 border-zinc-700"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Regenerate
                    </Button>
                  </div>
                  <div className="text-xs text-zinc-500">
                    <p>Model: {result.model}</p>
                    <p className="truncate">Prompt: {result.prompt}</p>
                  </div>
                </div>
              ) : result?.status === 'pending' ? (
                <div className="aspect-video flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-yellow-500/20 flex items-center justify-center mb-4">
                    <Clock className="w-10 h-10 text-yellow-500" />
                  </div>
                  <p className="text-zinc-400">Video generation queued</p>
                  <p className="text-xs text-zinc-600 mt-2">
                    {result.message || 'Check your library for updates'}
                  </p>
                </div>
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-zinc-800 flex items-center justify-center mb-4">
                    <Video className="w-10 h-10 text-zinc-600" />
                  </div>
                  <p className="text-zinc-400">Your generated video will appear here</p>
                  <p className="text-xs text-zinc-600 mt-2">Enter a prompt and click generate</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;
