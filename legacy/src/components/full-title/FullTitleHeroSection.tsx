import { TrendingDown, Shield, Zap, Calculator } from "lucide-react";
import utilityProAuditLogo from "@/assets/utility-audit-pro-logo.png";

interface FullTitleHeroSectionProps {
  userName?: string;
}

const FullTitleHeroSection = ({ userName }: FullTitleHeroSectionProps) => {
  return (
    <section className="relative py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          {/* Logo */}
          <img 
            src={utilityProAuditLogo} 
            alt="Utility Pro Audit Logo"
            className="w-40 md:w-56 h-auto mb-6 drop-shadow-2xl"
            style={{ filter: 'drop-shadow(0 4px 20px rgba(255,255,255,0.3))' }}
          />
          
          {/* Tagline */}
          <h1 className="text-lg md:text-xl font-bold text-white mb-2 tracking-wide"
            style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
          >
            WATCH, REPORT, RESOLVE, TOGETHER
          </h1>
          
          {/* Welcome Message */}
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-8"
            style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
          >
            Welcome{userName ? `, ${userName}` : ''}!
          </h2>
          
          {/* Feature Icons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-10 max-w-2xl">
            <div className="flex flex-col items-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <TrendingDown className="h-8 w-8 md:h-10 md:w-10 text-green-400 mb-2" />
              <p className="text-sm md:text-base text-white/90 font-medium">Cost Reduction</p>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <Shield className="h-8 w-8 md:h-10 md:w-10 text-green-400 mb-2" />
              <p className="text-sm md:text-base text-white/90 font-medium">Energy Security</p>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <Zap className="h-8 w-8 md:h-10 md:w-10 text-green-400 mb-2" />
              <p className="text-sm md:text-base text-white/90 font-medium">Efficiency</p>
            </div>
            <div className="flex flex-col items-center p-4 bg-white/10 backdrop-blur-sm rounded-xl">
              <Calculator className="h-8 w-8 md:h-10 md:w-10 text-green-400 mb-2" />
              <p className="text-sm md:text-base text-white/90 font-medium">Analytics</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FullTitleHeroSection;
