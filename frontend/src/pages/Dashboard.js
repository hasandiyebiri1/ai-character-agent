import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { 
  Image, 
  Video, 
  Users, 
  Plus, 
  ArrowRight,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { 
      icon: Image, 
      label: 'Generate Image', 
      path: '/generate/image',
      color: 'bg-electric-cyan/20 text-electric-cyan',
      description: 'Create AI images'
    },
    { 
      icon: Video, 
      label: 'Generate Video', 
      path: '/generate/video',
      color: 'bg-electric-pink/20 text-electric-pink',
      description: 'Create AI videos'
    },
    { 
      icon: Users, 
      label: 'New Character', 
      path: '/characters/new',
      color: 'bg-electric-purple/20 text-electric-purple',
      description: 'Create a character'
    },
  ];

  return (
    <div className="min-h-screen p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sora text-3xl font-bold text-white mb-2">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-zinc-400">
          Your creative dashboard - generate images, videos, and manage characters
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400 mb-1">Total Images</p>
                <p className="text-3xl font-sora font-bold text-white">
                  {loading ? '...' : stats?.total_images || 0}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-electric-cyan/20 flex items-center justify-center">
                <Image className="w-6 h-6 text-electric-cyan" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400 mb-1">Total Videos</p>
                <p className="text-3xl font-sora font-bold text-white">
                  {loading ? '...' : stats?.total_videos || 0}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-electric-pink/20 flex items-center justify-center">
                <Video className="w-6 h-6 text-electric-pink" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400 mb-1">Characters</p>
                <p className="text-3xl font-sora font-bold text-white">
                  {loading ? '...' : stats?.total_characters || 0}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-electric-purple/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-electric-purple" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="font-sora text-xl font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <button
              key={action.path}
              onClick={() => navigate(action.path)}
              data-testid={`quick-action-${action.label.toLowerCase().replace(' ', '-')}`}
              className="group relative bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 rounded-xl p-6 text-left transition-all"
            >
              <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mb-4`}>
                <action.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-white mb-1">{action.label}</h3>
              <p className="text-sm text-zinc-400">{action.description}</p>
              <ArrowRight className="absolute top-6 right-6 w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* Recent Generations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-sora text-xl font-semibold text-white">Recent Generations</h2>
          <Button 
            variant="ghost" 
            onClick={() => navigate('/library')}
            className="text-zinc-400 hover:text-white"
          >
            View All
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="aspect-square bg-zinc-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : stats?.recent_generations?.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {stats.recent_generations.map((gen) => (
              <button
                key={gen.generation_id}
                onClick={() => navigate(`/library/${gen.generation_id}`)}
                className="group relative aspect-square bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 rounded-xl overflow-hidden transition-all"
              >
                {gen.result_base64 ? (
                  <img 
                    src={`data:image/png;base64,${gen.result_base64}`}
                    alt={gen.prompt}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {gen.type === 'video' ? (
                      <Video className="w-8 h-8 text-zinc-600" />
                    ) : (
                      <Image className="w-8 h-8 text-zinc-600" />
                    )}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-xs text-zinc-300 truncate">{gen.prompt}</p>
                    <p className="text-xs text-zinc-500 mt-1">{gen.model}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <Card className="bg-zinc-900/50 border-zinc-800 border-dashed">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-zinc-600" />
              </div>
              <h3 className="font-semibold text-white mb-2">No generations yet</h3>
              <p className="text-sm text-zinc-400 mb-4">
                Start creating amazing AI content
              </p>
              <Button 
                onClick={() => navigate('/generate/image')}
                className="bg-white text-black hover:bg-gray-200"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create First Image
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
