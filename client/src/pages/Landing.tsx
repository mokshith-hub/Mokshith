import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, Zap, BarChart3, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <nav className="px-6 py-4 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-1.5 rounded-lg">
            <Activity className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">ATHLETE<span className="text-primary">AI</span></span>
        </div>
        <div className="flex gap-4">
          <a href="/api/login">
            <Button variant="ghost" className="font-medium">Log In</Button>
          </a>
          <a href="/api/login">
            <Button className="font-medium shadow-lg shadow-primary/20">Get Started</Button>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 md:py-20 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl -z-10 animate-pulse delay-1000" />

        <div className="max-w-4xl w-full text-center space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
              AI-POWERED PERFORMANCE TRACKING
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight tracking-tighter text-foreground mb-6">
              UNLOCK YOUR <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">PEAK POTENTIAL</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Professional-grade athletic assessment in your pocket. Use computer vision to analyze form, count reps, and benchmark your performance against global standards.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a href="/api/login" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 rounded-xl shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                  Start Your Assessment
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 rounded-xl bg-background/50 backdrop-blur border-2">
                View Demo
              </Button>
            </div>
          </motion.div>

          {/* Features Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid md:grid-cols-3 gap-8 mt-20 text-left"
          >
            <div className="bg-card p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Real-time Analysis</h3>
              <p className="text-muted-foreground">Computer vision tracks your joints in real-time to ensure perfect form and accurate rep counting.</p>
            </div>
            
            <div className="bg-card p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Global Benchmarks</h3>
              <p className="text-muted-foreground">Compare your performance against thousands of athletes in your age and gender group.</p>
            </div>

            <div className="bg-card p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Cheat Detection</h3>
              <p className="text-muted-foreground">AI automatically flags incomplete reps or poor form so your results are always valid.</p>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-muted-foreground text-sm">
        <p>© 2024 AthleteAI. All rights reserved.</p>
      </footer>
    </div>
  );
}
