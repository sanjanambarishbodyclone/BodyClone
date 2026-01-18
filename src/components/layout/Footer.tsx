import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, ArrowRight, Linkedin, Twitter, Facebook } from "lucide-react";
import bodycloneLogo from "@/assets/bodyclone-logo.jpeg";

const Footer = () => {
  return (
    <footer className="relative bg-gradient-to-b from-slate-100 via-slate-50 to-white text-foreground py-20 overflow-hidden border-t border-border">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-1/4 left-0 w-60 h-60 bg-gradient-to-tr from-accent/10 to-transparent rounded-full blur-3xl opacity-50" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="space-y-6 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg group-hover:shadow-glow transition-all duration-300 group-hover:scale-105">
                <img src={bodycloneLogo} alt="BodyClone Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-bold text-xl text-foreground">
                Body<span className="text-primary">Clone</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              A Human Digital Twin platform integrating real-time data and advanced modeling 
              to simulate physical and behavioral health characteristics.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:scale-110 transition-all duration-300 group">
                <Linkedin className="w-4 h-4 text-muted-foreground group-hover:text-white" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:scale-110 transition-all duration-300 group">
                <Twitter className="w-4 h-4 text-muted-foreground group-hover:text-white" />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:scale-110 transition-all duration-300 group">
                <Facebook className="w-4 h-4 text-muted-foreground group-hover:text-white" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-foreground mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm">
              {[
                { to: "/dashboard", label: "Dashboard" },
                { to: "/health-history", label: "Health History" },
                { to: "/clinical-reports", label: "Clinical Reports" },
                { to: "/surgery-history", label: "Surgery History" },
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to} 
                    className="text-muted-foreground hover:text-primary transition-all duration-300 flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                    <span className="group-hover:translate-x-1 transition-transform duration-300">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-display font-semibold text-foreground mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              Legal
            </h4>
            <ul className="space-y-3 text-sm">
              {[
                { to: "/privacy", label: "Privacy Policy" },
                { to: "/terms", label: "Terms & Conditions" },
                { to: "/hipaa", label: "HIPAA Compliance" },
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to} 
                    className="text-muted-foreground hover:text-primary transition-all duration-300 flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                    <span className="group-hover:translate-x-1 transition-transform duration-300">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold text-foreground mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              Contact
            </h4>
            <ul className="space-y-4 text-sm">
              <li className="group">
                <a href="mailto:sampathkumar@bodyclone.in" className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-all duration-300">
                  <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <span className="group-hover:translate-x-1 transition-transform">sampathkumar@bodyclone.in</span>
                </a>
              </li>
              <li className="group">
                <a href="tel:+919380785319" className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-all duration-300">
                  <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <span className="group-hover:translate-x-1 transition-transform">+91 9380785319</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-muted-foreground">
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <span className="leading-relaxed">IIT Alumni Centre, Bommasandra Village, Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © 2024 BodyClone Innovations. CIN: U62020KA2024PTC185506. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Powered by</span>
            <span className="text-xs font-medium text-primary">AI Technology</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;