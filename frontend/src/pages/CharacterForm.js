import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Upload, X, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const CharacterForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tags: [],
    reference_images: []
  });
  const [tagInput, setTagInput] = useState('');

  const handleImageUpload = async (files) => {
    if (!files?.length) return;
    
    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map(file => api.uploadFile(file));
      const results = await Promise.all(uploadPromises);
      
      setFormData(prev => ({
        ...prev,
        reference_images: [...prev.reference_images, ...results.map(r => r.path)]
      }));
      toast.success(`${files.length} image(s) uploaded`);
    } catch (error) {
      toast.error('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      reference_images: prev.reference_images.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Please enter a character name');
      return;
    }
    
    setLoading(true);
    try {
      await api.createCharacter(formData);
      toast.success('Character created!');
      navigate('/characters');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create character');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/characters')}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Characters</span>
        </button>
        <h1 className="font-sora text-3xl font-bold text-white">Create Character</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="form-label">Character Name *</Label>
              <Input
                id="name"
                placeholder="Enter character name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-zinc-800/50 border-zinc-700 text-white"
                data-testid="character-name-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="form-label">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your character..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-zinc-800/50 border-zinc-700 text-white min-h-[100px]"
                data-testid="character-description-input"
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label className="form-label">Tags</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add a tag"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="bg-zinc-800/50 border-zinc-700 text-white flex-1"
                />
                <Button 
                  type="button" 
                  onClick={addTag}
                  variant="outline"
                  className="border-zinc-700"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag, i) => (
                    <span 
                      key={i}
                      className="inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full bg-zinc-800 text-zinc-300"
                    >
                      {tag}
                      <button 
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reference Images */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white">Reference Images</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-zinc-400 mb-4">
              Upload multiple angles and expressions for better character consistency
            </p>
            
            {/* Upload Area */}
            <label 
              className="block border-2 border-dashed border-zinc-700 rounded-xl p-8 text-center cursor-pointer hover:border-zinc-600 transition-colors"
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleImageUpload(e.target.files)}
                className="hidden"
                data-testid="image-upload-input"
              />
              {uploading ? (
                <Loader2 className="w-8 h-8 animate-spin text-zinc-500 mx-auto mb-2" />
              ) : (
                <Upload className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
              )}
              <p className="text-zinc-400">
                {uploading ? 'Uploading...' : 'Click or drag images to upload'}
              </p>
              <p className="text-xs text-zinc-600 mt-1">PNG, JPG up to 10MB each</p>
            </label>

            {/* Uploaded Images */}
            {formData.reference_images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                {formData.reference_images.map((path, i) => (
                  <div key={i} className="relative group aspect-square">
                    <img 
                      src={api.getFileUrl(path)}
                      alt={`Reference ${i + 1}`}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 w-6 h-6 bg-black/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-4">
          <Button 
            type="button"
            variant="outline"
            onClick={() => navigate('/characters')}
            className="border-zinc-700"
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={loading}
            className="bg-white text-black hover:bg-gray-200"
            data-testid="create-character-btn"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Character'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CharacterForm;
