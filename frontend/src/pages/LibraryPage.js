import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Image, 
  Video, 
  Search, 
  Trash2,
  Download,
  LayoutGrid,
  List
} from 'lucide-react';
import { toast } from 'sonner';

const LibraryPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    loadLibrary();
  }, [filter]);

  const loadLibrary = async () => {
    setLoading(true);
    try {
      const type = filter === 'all' ? null : filter;
      const data = await api.getLibrary(type);
      setItems(data);
    } catch (error) {
      toast.error('Failed to load library');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this item?')) return;
    
    try {
      await api.deleteGeneration(id);
      toast.success('Item deleted');
      loadLibrary();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleDownload = (item, e) => {
    e.stopPropagation();
    
    if (item.result_base64) {
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${item.result_base64}`;
      link.download = `ai-${item.type}-${item.generation_id}.png`;
      link.click();
    } else if (item.result_url) {
      window.open(api.getFileUrl(item.result_url), '_blank');
    }
  };

  const filteredItems = items.filter(item =>
    item.prompt?.toLowerCase().includes(search.toLowerCase()) ||
    item.model?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sora text-3xl font-bold text-white mb-2">Library</h1>
        <p className="text-zinc-400">
          All your generated images and videos in one place
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <Tabs value={filter} onValueChange={setFilter} className="w-full sm:w-auto">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="all" className="data-[state=active]:bg-zinc-800">All</TabsTrigger>
            <TabsTrigger value="image" className="data-[state=active]:bg-zinc-800">
              <Image className="w-4 h-4 mr-1" />
              Images
            </TabsTrigger>
            <TabsTrigger value="video" className="data-[state=active]:bg-zinc-800">
              <Video className="w-4 h-4 mr-1" />
              Videos
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <Input
            placeholder="Search by prompt or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-zinc-900/50 border-zinc-800 text-white"
            data-testid="search-library"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('grid')}
            className={viewMode === 'grid' ? 'bg-zinc-700' : 'border-zinc-700'}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => setViewMode('list')}
            className={viewMode === 'list' ? 'bg-zinc-700' : 'border-zinc-700'}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className={viewMode === 'grid' 
          ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          : "space-y-2"
        }>
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className={viewMode === 'grid' 
                ? "aspect-square bg-zinc-800 rounded-xl animate-pulse"
                : "h-20 bg-zinc-800 rounded-xl animate-pulse"
              }
            />
          ))}
        </div>
      ) : filteredItems.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredItems.map((item) => (
              <Card
                key={item.generation_id}
                className="group bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer overflow-hidden"
                onClick={() => navigate(`/library/${item.generation_id}`)}
              >
                <CardContent className="p-0 relative aspect-square">
                  {item.result_base64 ? (
                    <img 
                      src={`data:image/png;base64,${item.result_base64}`}
                      alt={item.prompt}
                      className="w-full h-full object-cover"
                    />
                  ) : item.type === 'video' && item.result_url ? (
                    <video 
                      src={api.getFileUrl(item.result_url)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-800">
                      {item.type === 'video' ? (
                        <Video className="w-8 h-8 text-zinc-600" />
                      ) : (
                        <Image className="w-8 h-8 text-zinc-600" />
                      )}
                    </div>
                  )}

                  {/* Type Badge */}
                  <div className="absolute top-2 left-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      item.type === 'video' 
                        ? 'bg-pink-500/20 text-pink-400' 
                        : 'bg-cyan-500/20 text-cyan-400'
                    }`}>
                      {item.type}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => handleDownload(item, e)}
                      className="w-8 h-8 bg-black/50 hover:bg-black/70"
                    >
                      <Download className="w-4 h-4 text-white" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => handleDelete(item.generation_id, e)}
                      className="w-8 h-8 bg-black/50 hover:bg-red-500/50"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                    </Button>
                  </div>

                  {/* Info Overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-xs text-white truncate">{item.prompt}</p>
                    <p className="text-xs text-zinc-400 mt-1">{item.model}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => (
              <Card
                key={item.generation_id}
                className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer"
                onClick={() => navigate(`/library/${item.generation_id}`)}
              >
                <CardContent className="p-4 flex items-center gap-4">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    {item.result_base64 ? (
                      <img 
                        src={`data:image/png;base64,${item.result_base64}`}
                        alt={item.prompt}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-800">
                        {item.type === 'video' ? (
                          <Video className="w-6 h-6 text-zinc-600" />
                        ) : (
                          <Image className="w-6 h-6 text-zinc-600" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{item.prompt}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        item.type === 'video' 
                          ? 'bg-pink-500/20 text-pink-400' 
                          : 'bg-cyan-500/20 text-cyan-400'
                      }`}>
                        {item.type}
                      </span>
                      <span className="text-xs text-zinc-500">{item.model}</span>
                      <span className="text-xs text-zinc-600">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => handleDownload(item, e)}
                      className="w-8 h-8"
                    >
                      <Download className="w-4 h-4 text-zinc-400" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={(e) => handleDelete(item.generation_id, e)}
                      className="w-8 h-8 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4 text-zinc-400" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800 border-dashed">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto mb-4">
              {filter === 'video' ? (
                <Video className="w-8 h-8 text-zinc-600" />
              ) : (
                <Image className="w-8 h-8 text-zinc-600" />
              )}
            </div>
            <h3 className="font-semibold text-white mb-2">
              {search ? 'No results found' : 'No items yet'}
            </h3>
            <p className="text-sm text-zinc-400 mb-4">
              {search 
                ? 'Try a different search term'
                : 'Start generating to build your library'
              }
            </p>
            {!search && (
              <Button 
                onClick={() => navigate('/generate/image')}
                className="bg-white text-black hover:bg-gray-200"
              >
                Generate First Item
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LibraryPage;
