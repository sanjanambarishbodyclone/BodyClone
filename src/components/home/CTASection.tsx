import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import bodycloneLogo from "@/assets/bodyclone-logo.jpeg";
import { ScrollAnimate } from "@/components/ui/scroll-animate";

const CTASection = () => {
  return (
    <section className="py-28 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-primary" />
      
      {/* Animated gradient orbs - Softer blue spectrum */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-sky-400/20 via-blue-500/15 to-transparent rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-white/8 via-blue-400/8 to-transparent rounded-full blur-3xl animate-float-delayed" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-radial from-white/5 to-transparent rounded-full blur-2xl animate-pulse-glow" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo - Centered */}
          <ScrollAnimate animation="zoom-in">
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-3xl overflow-hidden mb-6 shadow-glow ring-4 ring-white/20 hover:ring-white/40 hover:scale-105 transition-all duration-300">
              <img src={bodycloneLogo} alt="BodyClone" className="w-full h-full object-cover" />
            </div>
          </ScrollAnimate>
          
          {/* Badge below logo */}
          <ScrollAnimate animation="fade-up" delay={100}>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4 text-sky-300 animate-sparkle" />
              <span>Start Your Journey Today</span>
            </div>
          </ScrollAnimate>
          
          <ScrollAnimate animation="fade-up" delay={200}>
            <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-white mb-8 leading-tight">
              Take Control of Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-200 to-indigo-300 animate-gradient-shift">Health Data</span>
            </h2>
          </ScrollAnimate>
          
          <ScrollAnimate animation="fade-up" delay={300}>
            <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of users who trust BodyClone for their health data management. 
              Create your digital health twin and take control of your wellness.
            </p>
          </ScrollAnimate>
          
          <ScrollAnimate animation="fade-up" delay={400}>
            <div className="flex flex-col items-center gap-3">
              <Link to="/auth?mode=signup">
                <Button 
                  size="xl" 
                  className="min-w-[200px] bg-white text-primary hover:bg-white/90 font-semibold shadow-lg group"
                >
                  Create Free Account
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="hero-outline" size="xl" className="min-w-[200px]">
                  Explore Dashboard
                </Button>
              </Link>
            </div>
          </ScrollAnimate>
        </div>
      </div>
    </section>
  );
};

export default CTASection;