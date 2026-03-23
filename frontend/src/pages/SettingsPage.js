import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { 
  User, 
  Key, 
  Palette,
  Save,
  Loader2,
  Check,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';

const SettingsPage = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [apiKeys, setApiKeys] = useState({
    openai_key: '',
    anthropic_key: '',
    gemini_key: '',
    seedance_key: ''
  });
  const [showKeys, setShowKeys] = useState({
    openai: false,
    anthropic: false,
    gemini: false,
    seedance: false
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await api.updateSettings({
        theme,
        default_image_model: settings.default_image_model,
        default_video_model: settings.default_video_model,
        default_text_model: settings.default_text_model
      });
      toast.success('Settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveApiKeys = async () => {
    setSaving(true);
    try {
      const keysToUpdate = {};
      if (apiKeys.openai_key) keysToUpdate.openai_key = apiKeys.openai_key;
      if (apiKeys.anthropic_key) keysToUpdate.anthropic_key = apiKeys.anthropic_key;
      if (apiKeys.gemini_key) keysToUpdate.gemini_key = apiKeys.gemini_key;
      if (apiKeys.seedance_key) keysToUpdate.seedance_key = apiKeys.seedance_key;
      
      await api.updateApiKeys(keysToUpdate);
      setApiKeys({ openai_key: '', anthropic_key: '', gemini_key: '', seedance_key: '' });
      await loadSettings();
      toast.success('API keys updated');
    } catch (error) {
      toast.error('Failed to update API keys');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sora text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-zinc-400">
          Manage your account, API keys, and preferences
        </p>
      </div>

      <div className="space-y-6">
        {/* Profile */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-electric-purple/20 flex items-center justify-center">
                <User className="w-5 h-5 text-electric-purple" />
              </div>
              <div>
                <CardTitle className="text-white">Profile</CardTitle>
                <CardDescription>Your account information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              {user?.picture ? (
                <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-electric-purple flex items-center justify-center text-white text-xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-lg font-medium text-white">{user?.name}</p>
                <p className="text-sm text-zinc-400">{user?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-electric-cyan/20 flex items-center justify-center">
                <Palette className="w-5 h-5 text-electric-cyan" />
              </div>
              <div>
                <CardTitle className="text-white">Appearance</CardTitle>
                <CardDescription>Customize how the app looks</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">Dark Mode</Label>
                <p className="text-sm text-zinc-500">Use dark theme</p>
              </div>
              <Switch 
                checked={theme === 'dark'}
                onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                data-testid="theme-switch"
              />
            </div>

            <div className="space-y-2">
              <Label className="form-label">Default Image Model</Label>
              <Select 
                value={settings?.default_image_model || 'gpt-image-1'} 
                onValueChange={(v) => setSettings({ ...settings, default_image_model: v })}
              >
                <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="gpt-image-1" className="text-zinc-300">GPT Image 1</SelectItem>
                  <SelectItem value="gemini-3-pro-image-preview" className="text-zinc-300">Gemini Nano Banana</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="form-label">Default Video Model</Label>
              <Select 
                value={settings?.default_video_model || 'sora-2'} 
                onValueChange={(v) => setSettings({ ...settings, default_video_model: v })}
              >
                <SelectTrigger className="bg-zinc-800/50 border-zinc-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="sora-2" className="text-zinc-300">Sora 2</SelectItem>
                  <SelectItem value="sora-2-pro" className="text-zinc-300">Sora 2 Pro</SelectItem>
                  <SelectItem value="seedance-2.0" className="text-zinc-300">Seedance 2.0</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleSaveSettings}
              disabled={saving}
              className="bg-white text-black hover:bg-gray-200"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* API Keys */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Key className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <CardTitle className="text-white">API Keys</CardTitle>
                <CardDescription>Connect your own API keys for generation</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-zinc-400">
              By default, we use platform keys. Add your own keys for unlimited usage.
            </p>

            {/* OpenAI */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="form-label">OpenAI API Key</Label>
                {settings?.has_openai_key && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type={showKeys.openai ? 'text' : 'password'}
                  placeholder={settings?.has_openai_key ? '••••••••••••••••' : 'sk-...'}
                  value={apiKeys.openai_key}
                  onChange={(e) => setApiKeys({ ...apiKeys, openai_key: e.target.value })}
                  className="bg-zinc-800/50 border-zinc-700 text-white pr-10"
                  data-testid="openai-key-input"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys({ ...showKeys, openai: !showKeys.openai })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showKeys.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Anthropic */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="form-label">Anthropic API Key</Label>
                {settings?.has_anthropic_key && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type={showKeys.anthropic ? 'text' : 'password'}
                  placeholder={settings?.has_anthropic_key ? '••••••••••••••••' : 'sk-ant-...'}
                  value={apiKeys.anthropic_key}
                  onChange={(e) => setApiKeys({ ...apiKeys, anthropic_key: e.target.value })}
                  className="bg-zinc-800/50 border-zinc-700 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys({ ...showKeys, anthropic: !showKeys.anthropic })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showKeys.anthropic ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Gemini */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="form-label">Google Gemini API Key</Label>
                {settings?.has_gemini_key && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type={showKeys.gemini ? 'text' : 'password'}
                  placeholder={settings?.has_gemini_key ? '••••••••••••••••' : 'AIza...'}
                  value={apiKeys.gemini_key}
                  onChange={(e) => setApiKeys({ ...apiKeys, gemini_key: e.target.value })}
                  className="bg-zinc-800/50 border-zinc-700 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys({ ...showKeys, gemini: !showKeys.gemini })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showKeys.gemini ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Seedance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="form-label">Seedance API Key (ByteDance)</Label>
                {settings?.has_seedance_key && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  type={showKeys.seedance ? 'text' : 'password'}
                  placeholder={settings?.has_seedance_key ? '••••••••••••••••' : 'Enter Seedance API key'}
                  value={apiKeys.seedance_key}
                  onChange={(e) => setApiKeys({ ...apiKeys, seedance_key: e.target.value })}
                  className="bg-zinc-800/50 border-zinc-700 text-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKeys({ ...showKeys, seedance: !showKeys.seedance })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showKeys.seedance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-zinc-500">
                Get your Seedance API key from Volcengine, APIYI, or fal.ai
              </p>
            </div>

            <Button 
              onClick={handleSaveApiKeys}
              disabled={saving || (!apiKeys.openai_key && !apiKeys.anthropic_key && !apiKeys.gemini_key && !apiKeys.seedance_key)}
              className="bg-white text-black hover:bg-gray-200"
              data-testid="save-api-keys-btn"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Key className="w-4 h-4 mr-2" />
              )}
              Save API Keys
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
