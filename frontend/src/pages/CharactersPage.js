import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { 
  Plus, 
  Search, 
  Users,
  MoreVertical,
  Archive,
  Trash2,
  Edit
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { toast } from 'sonner';

const CharactersPage = () => {
  const navigate = useNavigate();
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    loadCharacters();
  }, [showArchived]);

  const loadCharacters = async () => {
    try {
      const data = await api.getCharacters(showArchived);
      setCharacters(data);
    } catch (error) {
      toast.error('Failed to load characters');
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (id, isArchived) => {
    try {
      await api.updateCharacter(id, { is_archived: !isArchived });
      toast.success(isArchived ? 'Character unarchived' : 'Character archived');
      loadCharacters();
    } catch (error) {
      toast.error('Failed to update character');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this character?')) return;
    try {
      await api.deleteCharacter(id);
      toast.success('Character deleted');
      loadCharacters();
    } catch (error) {
      toast.error('Failed to delete character');
    }
  };

  const filteredCharacters = characters.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-sora text-3xl font-bold text-white mb-2">Characters</h1>
          <p className="text-zinc-400">
            Create and manage your AI characters for consistent generations
          </p>
        </div>
        <Button 
          onClick={() => navigate('/characters/new')}
          data-testid="new-character-btn"
          className="bg-white text-black hover:bg-gray-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Character
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <Input
            placeholder="Search characters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-zinc-900/50 border-zinc-800 text-white"
            data-testid="search-characters"
          />
        </div>
        <Button
          variant={showArchived ? "default" : "outline"}
          onClick={() => setShowArchived(!showArchived)}
          className={showArchived ? "bg-zinc-700" : "border-zinc-700 text-zinc-300"}
        >
          <Archive className="w-4 h-4 mr-2" />
          {showArchived ? 'Show Active' : 'Show Archived'}
        </Button>
      </div>

      {/* Characters Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-square bg-zinc-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredCharacters.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCharacters.map((character) => (
            <Card 
              key={character.character_id}
              className="group bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer overflow-hidden"
              onClick={() => navigate(`/characters/${character.character_id}`)}
            >
              <CardContent className="p-0">
                {/* Character Image */}
                <div className="aspect-square relative">
                  {character.reference_images?.length > 0 ? (
                    <img 
                      src={api.getFileUrl(character.reference_images[0])}
                      alt={character.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                      <Users className="w-12 h-12 text-zinc-600" />
                    </div>
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Actions */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/70">
                          <MoreVertical className="w-4 h-4 text-white" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/characters/${character.character_id}/edit`);
                          }}
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleArchive(character.character_id, character.is_archived);
                          }}
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        >
                          <Archive className="w-4 h-4 mr-2" />
                          {character.is_archived ? 'Unarchive' : 'Archive'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(character.character_id);
                          }}
                          className="text-red-400 focus:text-red-300 focus:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                
                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-white truncate">{character.name}</h3>
                  {character.description && (
                    <p className="text-sm text-zinc-400 truncate mt-1">{character.description}</p>
                  )}
                  {character.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {character.tags.slice(0, 3).map((tag, i) => (
                        <span 
                          key={i}
                          className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800 border-dashed">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-zinc-600" />
            </div>
            <h3 className="font-semibold text-white mb-2">
              {showArchived ? 'No archived characters' : 'No characters yet'}
            </h3>
            <p className="text-sm text-zinc-400 mb-4">
              {showArchived 
                ? 'Archive characters to keep them for later'
                : 'Create your first character to get started'
              }
            </p>
            {!showArchived && (
              <Button 
                onClick={() => navigate('/characters/new')}
                className="bg-white text-black hover:bg-gray-200"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Character
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CharactersPage;
