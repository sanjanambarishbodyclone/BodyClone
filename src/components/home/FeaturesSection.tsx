import { 
  FileText, 
  Activity, 
  Stethoscope, 
  Shield, 
  Clock, 
  Upload,
  ArrowRight,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ScrollAnimate } from "@/components/ui/scroll-animate";

const features = [
  {
    icon: FileText,
    title: "Health History",
    description: "Complete medical history including current complaints, known diseases, family history, and allergies.",
    gradient: "from-primary/15 via-primary/8 to-primary/3",
    iconGradient: "from-primary to-accent",
    delay: 0,
  },
  {
    icon: Upload,
    title: "Clinical Reports",
    description: "Upload and manage lab reports, prescriptions, and clinical documents in one secure place.",
    gradient: "from-accent/15 via-accent/8 to-accent/3",
    iconGradient: "from-accent to-primary",
    delay: 100,
  },
  {
    icon: Stethoscope,
    title: "Surgery History",
    description: "Track past surgeries, procedures, and recovery timelines with detailed documentation.",
    gradient: "from-primary/15 via-primary/8 to-primary/3",
    iconGradient: "from-primary to-accent",
    delay: 200,
  },
  {
    icon: Activity,
    title: "Real-time Monitoring",
    description: "Watch real-time data forecasting and health metrics with advanced analytics.",
    gradient: "from-accent/15 via-accent/8 to-accent/3",
    iconGradient: "from-accent to-primary",
    delay: 300,
  },
  {
    icon: Shield,
    title: "Secure Storage",
    description: "Enterprise-grade security with encrypted data storage and HIPAA compliance.",
    gradient: "from-primary/15 via-primary/8 to-primary/3",
    iconGradient: "from-primary to-accent",
    delay: 400,
  },
  {
    icon: Clock,
    title: "24/7 Access",
    description: "Access your health records anytime, anywhere from any device.",
    gradient: "from-accent/15 via-accent/8 to-accent/3",
    iconGradient: "from-accent to-primary",
    delay: 500,
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-28 bg-gradient-to-b from-background via-secondary/50 to-background relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-primary/8 to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl from-accent/8 to-transparent rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-gradient-to-r from-sky-500/5 to-transparent rounded-full blur-3xl" />
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(to right, hsl(var(--primary)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <ScrollAnimate animation="fade-up" className="text-center max-w-3xl mx-auto mb-20">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/15 to-accent/15 text-primary text-sm font-medium mb-6 border border-primary/20 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Features
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-6">
            Everything You Need for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient-shift">
              Complete Health Management
            </span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Comprehensive tools to manage your health data, track medical history, 
            and stay connected with healthcare providers.
          </p>
        </ScrollAnimate>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <ScrollAnimate 
              key={feature.title}
              animation="fade-up"
              delay={feature.delay}
              duration={500}
            >
              <div 
                className={`group h-full p-5 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl bg-card border border-border/50 shadow-card hover:shadow-hover transition-all duration-500 hover:-translate-y-1 relative overflow-hidden`}
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                
                {/* Subtle glow effect on hover */}
                <div className="absolute -inset-px bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 opacity-0 group-hover:opacity-100 rounded-2xl sm:rounded-3xl blur-lg transition-opacity duration-500" />
                
                <div className="relative z-10">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br ${feature.iconGradient} flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-105 transition-all duration-300 shadow-md group-hover:shadow-lg`}>
                    <feature.icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
                  </div>
                  <h3 className="text-base sm:text-lg lg:text-xl font-display font-semibold text-foreground mb-2 sm:mb-3 group-hover:text-primary transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4 sm:mt-6 flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    <span className="text-sm font-medium">Learn more</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </ScrollAnimate>
          ))}
        </div>

        {/* Bottom CTA Section */}
        <ScrollAnimate animation="fade-up" delay={200} className="mt-12 sm:mt-16 lg:mt-20">
          <div className="p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border border-primary/20">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8">
              <div className="text-center lg:text-left">
                <h3 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground mb-2 sm:mb-3">
                  Ready to Transform Your Health Journey?
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
                  Join thousands of users who trust BodyClone for their health management needs.
                </p>
              </div>
              <div className="flex flex-col items-center gap-3 w-full sm:w-auto">
                <Link to="/auth?mode=signup" className="w-full sm:w-auto">
                  <Button size="lg" className="group w-full min-w-[160px]">
                    Start Free Trial
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full min-w-[160px]">
                    View Demo
                  </Button>
                </Link>
              </div>
            </div>
            
            {/* Trust badges */}
            <div className="mt-6 sm:mt-8 lg:mt-10 pt-6 sm:pt-8 border-t border-primary/10 flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8">
              {[
                "HIPAA Compliant",
                "SOC 2 Certified",
                "256-bit Encryption",
              ].map((badge, i) => (
                <div key={i} className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <span className="text-xs sm:text-sm">{badge}</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollAnimate>
      </div>
    </section>
  );
};

export default FeaturesSection;