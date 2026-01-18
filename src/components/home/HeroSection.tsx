import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Activity, Users, Sparkles, CheckCircle, Zap, Heart } from "lucide-react";
import bodycloneLogo from "@/assets/bodyclone-logo.jpeg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 gradient-hero" />
      
      {/* Animated Gradient Orbs - Softer blue spectrum */}
      <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 via-sky-500/15 to-blue-600/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-500/18 via-sky-400/12 to-sky-500/18 rounded-full blur-3xl animate-float-delayed" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-radial from-primary/10 to-transparent rounded-full blur-2xl animate-pulse-glow" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-gradient-to-t from-sky-500/15 to-transparent rounded-full blur-3xl animate-float-slow" />
      
      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: '50px 50px'
        }}
      />
      
      {/* Animated Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-primary/30 to-transparent animate-scan-line" />
        <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-sky-400/20 to-transparent animate-scan-line-delayed" />
        <div className="absolute top-0 left-2/3 w-px h-full bg-gradient-to-b from-transparent via-blue-400/15 to-transparent animate-scan-line" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 py-32 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div className="space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 text-sm font-medium animate-fade-in shadow-lg hover:bg-white/15 transition-all duration-300 cursor-default">
              <Sparkles className="w-4 h-4 animate-sparkle text-sky-300" />
              <span>AI-Powered Health Management</span>
              <span className="ml-1 px-2 py-0.5 rounded-full bg-primary/30 text-xs">New</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold text-white leading-tight animate-slide-up">
              Your Health,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-300 to-indigo-300 animate-gradient-shift">
                Just a Tap Away
              </span>
            </h1>

            <p className="text-lg md:text-xl text-white/80 max-w-xl mx-auto lg:mx-0 animate-slide-up animation-delay-100 leading-relaxed">
              Book trusted doctors, manage prescriptions, and track your health journey — anytime, anywhere. Your digital health twin for comprehensive care.
            </p>

            {/* Feature bullets */}
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start animate-slide-up animation-delay-200">
              {[
                { icon: CheckCircle, text: "HIPAA Compliant" },
                { icon: Zap, text: "Real-time Sync" },
                { icon: Heart, text: "24/7 Support" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-white/70 text-sm bg-white/5 px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300">
                  <item.icon className="w-4 h-4 text-sky-400" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 items-center lg:items-start animate-slide-up animation-delay-300">
              <Link to="/auth?mode=signup">
                <Button variant="hero" size="xl" className="min-w-[180px] group btn-magnetic">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="hero-outline" size="xl" className="min-w-[180px]">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="relative hidden lg:block">
            {/* Logo floating behind cards */}
            <div className="absolute -top-12 right-8 w-56 h-56 rounded-full overflow-hidden opacity-25 blur-sm animate-float-slow">
              <img src={bodycloneLogo} alt="" className="w-full h-full object-cover" />
            </div>
            
            <div className="space-y-4">
              {/* Main Card */}
              <div className="glass-card rounded-3xl p-7 backdrop-blur-xl bg-white/95 shadow-elevated animate-slide-up animation-delay-200 hover:shadow-hover hover:-translate-y-1 transition-all duration-500 group border border-white/50">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center group-hover:scale-105 transition-all duration-300 shadow-md">
                    <Activity className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-foreground text-lg">Real-time Health Monitoring</h3>
                    <p className="text-sm text-muted-foreground">Track vitals and get instant insights</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: "72", label: "Heart Rate", color: "from-primary/20 to-primary/5" },
                    { value: "120/80", label: "Blood Pressure", color: "from-sky-500/20 to-sky-500/5" },
                    { value: "98%", label: "SpO2", color: "from-blue-500/20 to-blue-500/5" },
                  ].map((item, i) => (
                    <div key={i} className={`bg-gradient-to-br ${item.color} rounded-xl p-4 text-center hover:scale-105 hover:shadow-md transition-all duration-300 cursor-default border border-border/50`}>
                      <div className="text-2xl font-bold text-primary animate-pulse-subtle">{item.value}</div>
                      <div className="text-xs text-muted-foreground mt-1">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Secondary Cards - Aligned */}
              <div className="grid grid-cols-2 gap-4">
                {/* Next Appointment Card */}
                <div className="glass-card rounded-2xl p-5 backdrop-blur-xl bg-white/95 shadow-elevated animate-slide-up animation-delay-300 hover:shadow-hover hover:-translate-y-1 transition-all duration-500 border border-white/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center shadow-md">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground text-sm">Next Appointment</h4>
                      <p className="text-xs text-muted-foreground">Dr. Sarah Johnson</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-foreground">Tomorrow</div>
                    <div className="text-xs text-muted-foreground">10:00 AM</div>
                  </div>
                </div>

                {/* Data Protected Card */}
                <div className="glass-card rounded-2xl p-5 backdrop-blur-xl bg-white/95 shadow-elevated animate-slide-up animation-delay-400 hover:shadow-hover hover:-translate-y-1 transition-all duration-500 border border-white/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-primary/10 flex items-center justify-center shadow-md">
                      <Shield className="w-5 h-5 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground text-sm">Data Protected</h4>
                      <p className="text-xs text-muted-foreground">End-to-End Encrypted</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end">
                    <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
                  </div>
                </div>
              </div>

              {/* AI Analysis Card - Full width aligned */}
              <div className="glass-card rounded-xl p-4 backdrop-blur-xl bg-white/95 shadow-lg animate-slide-up animation-delay-500 hover:shadow-hover hover:-translate-y-1 transition-all duration-500 border border-white/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">AI Analysis Ready</div>
                      <div className="text-xs text-muted-foreground">Updated 2 min ago</div>
                    </div>
                  </div>
                  <Sparkles className="w-5 h-5 text-primary animate-sparkle" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;