import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { 
  Sparkles, 
  Image, 
  Video, 
  Users, 
  ArrowRight, 
  Zap,
  Layers,
  Settings2
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-void-black text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-electric-purple flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-sora font-semibold">AI Character Agent</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Button 
                onClick={() => navigate('/dashboard')}
                data-testid="dashboard-btn"
                className="bg-white text-black hover:bg-gray-200"
              >
                Dashboard
              </Button>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/login')}
                  data-testid="login-btn"
                  className="text-zinc-300 hover:text-white"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => navigate('/register')}
                  data-testid="register-btn"
                  className="bg-white text-black hover:bg-gray-200"
                >
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background */}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute inset-0 bg-glow-gradient opacity-50" />
        
        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
            <Zap className="w-4 h-4 text-electric-purple" />
            <span className="text-sm text-zinc-300">Powered by GPT-5.2, Sora 2, Gemini & More</span>
          </div>
          
          <h1 className="font-sora text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6">
            Create Consistent
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-purple to-electric-cyan">
              AI Characters
            </span>
          </h1>
          
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-10">
            Build your characters, generate stunning images and videos with multiple AI models. 
            Your creative studio powered by the latest AI technology.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg"
              onClick={handleGetStarted}
              data-testid="hero-get-started-btn"
              className="bg-white text-black hover:bg-gray-200 shadow-[0_0_30px_rgba(255,255,255,0.2)] px-8"
            >
              Start Creating
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-zinc-700 text-white hover:bg-zinc-800"
            >
              See Features
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-zinc-600 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 rounded-full bg-zinc-500" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-sora text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              A complete creative suite for AI-powered content generation
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Character Creation */}
            <div className="lg:col-span-2 group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:border-zinc-700 transition-all overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-electric-purple/10 rounded-full blur-3xl" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-electric-purple/20 flex items-center justify-center mb-6">
                  <Users className="w-6 h-6 text-electric-purple" />
                </div>
                <h3 className="font-sora text-xl font-semibold mb-3">Character Studio</h3>
                <p className="text-zinc-400 mb-6">
                  Create persistent characters from reference images. Use them across all your generations 
                  for consistent, recognizable content.
                </p>
                <img 
                  src="https://images.unsplash.com/photo-1771503735122-22405ba958f9?w=800&h=400&fit=crop"
                  alt="Character creation"
                  className="rounded-xl w-full h-48 object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </div>

            {/* Image Generation */}
            <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:border-zinc-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-electric-cyan/20 flex items-center justify-center mb-6">
                <Image className="w-6 h-6 text-electric-cyan" />
              </div>
              <h3 className="font-sora text-xl font-semibold mb-3">Image Generation</h3>
              <p className="text-zinc-400">
                Generate images with GPT Image 1 or Gemini Nano Banana. 
                Multiple models, endless possibilities.
              </p>
            </div>

            {/* Video Generation */}
            <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:border-zinc-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-electric-pink/20 flex items-center justify-center mb-6">
                <Video className="w-6 h-6 text-electric-pink" />
              </div>
              <h3 className="font-sora text-xl font-semibold mb-3">Video Generation</h3>
              <p className="text-zinc-400">
                Create videos with Sora 2 and Seedance 2.0. 
                From text prompts or reference images.
              </p>
            </div>

            {/* Multi-Provider */}
            <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:border-zinc-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center mb-6">
                <Layers className="w-6 h-6 text-yellow-500" />
              </div>
              <h3 className="font-sora text-xl font-semibold mb-3">Multi-Provider</h3>
              <p className="text-zinc-400">
                OpenAI, Claude, Gemini - switch between providers seamlessly. 
                Use our keys or bring your own.
              </p>
            </div>

            {/* API Key Management */}
            <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:border-zinc-700 transition-all">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-6">
                <Settings2 className="w-6 h-6 text-green-500" />
              </div>
              <h3 className="font-sora text-xl font-semibold mb-3">Your API Keys</h3>
              <p className="text-zinc-400">
                Connect your own API keys for full control. 
                Or use our platform keys to get started instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass rounded-3xl p-12">
            <h2 className="font-sora text-3xl sm:text-4xl font-bold mb-4">
              Ready to Create?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
              Join creators who are building amazing content with AI. 
              Start free, no credit card required.
            </p>
            <Button 
              size="lg"
              onClick={handleGetStarted}
              data-testid="cta-get-started-btn"
              className="bg-white text-black hover:bg-gray-200 shadow-[0_0_30px_rgba(255,255,255,0.2)] px-8"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-electric-purple flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-sm text-zinc-500">AI Character Agent</span>
          </div>
          <p className="text-sm text-zinc-600">
            Powered by OpenAI, Anthropic, Google & ByteDance
          </p>
        </div>
      </footer>

      {/* Noise overlay */}
      <div className="noise-overlay" />
    </div>
  );
};

export default LandingPage;
