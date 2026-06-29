import React from 'react';
import { Phone, Mail, MapPin, ExternalLink, ShieldCheck, CreditCard, Landmark } from 'lucide-react';
import { ScreenMode, StoreSettings } from '../types';

interface FooterProps {
  onNavigate: (mode: ScreenMode) => void;
  storeSettings: StoreSettings;
}

export default function Footer({ onNavigate, storeSettings }: FooterProps) {
  return (
    <footer className="bg-primary text-on-tertiary border-t border-white/5">
      <div className="w-full max-w-container-max mx-auto px-gutter py-xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-xl mb-lg">
          
          {/* Column 1: Brand Info */}
          <div className="flex flex-col gap-md">
            <div className="flex items-center gap-xs cursor-pointer select-none" onClick={() => onNavigate('home')}>
              {/* Star hexagon badge */}
              <svg viewBox="0 0 100 100" className="w-9 h-9">
                <polygon points="50,5 95,25 95,75 50,95 5,75 5,25" fill="#111318" stroke="#D4AF37" strokeWidth="4" />
                <circle cx="50" cy="50" r="22" fill="#D4AF37" />
                <polygon points="50,33 55,45 68,45 58,54 62,67 50,59 38,67 42,54 32,45 45,45" fill="#050608" />
              </svg>
              <span className="font-serif italic text-headline-sm font-bold text-white pl-1">
                {storeSettings.brandName}
              </span>
            </div>
            
            <p className="text-on-tertiary/60 text-sm leading-relaxed max-w-sm">
              Nepal's premier industrial and construction material destination. Vetted quality and reliable logistics with over {storeSettings.experienceYears} years of engineering supply expertise. Supplying premium grade cement, steel, power tools, paints, and aggregates nationwide.
            </p>
            
            {/* Social / Email Links */}
            <div className="flex gap-sm">
              <a href={storeSettings.whatsapp} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-[#111318] flex items-center justify-center hover:bg-secondary hover:text-black transition-colors text-on-tertiary">
                <span className="font-bold text-xs">WA</span>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-[#111318] flex items-center justify-center hover:bg-secondary hover:text-black transition-colors text-on-tertiary">
                <span className="font-bold text-xs">FB</span>
              </a>
              <a href={`mailto:${storeSettings.email}`} className="w-10 h-10 rounded-full bg-[#111318] flex items-center justify-center hover:bg-secondary hover:text-black transition-colors text-on-tertiary">
                <span className="font-bold text-xs">@</span>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-label-lg uppercase tracking-widest text-secondary font-bold mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3">
              <li>
                <button onClick={() => onNavigate('home')} className="text-on-tertiary/70 text-sm hover:text-on-tertiary hover:underline decoration-secondary transition-all cursor-pointer text-left">
                  Catalog Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('home')} className="text-on-tertiary/70 text-sm hover:text-on-tertiary hover:underline decoration-secondary transition-all text-left">
                  Core Inventory
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="text-on-tertiary/70 text-sm hover:text-on-tertiary hover:underline decoration-secondary transition-all text-left">
                  Merchant Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h4 className="font-label-lg uppercase tracking-widest text-secondary font-bold mb-6">
              Contact Us
            </h4>
            <div className="space-y-4 text-on-tertiary/80 text-sm">
              <div className="flex gap-sm items-start">
                <Phone className="w-4 h-4 text-secondary flex-shrink-0 mt-0.5" />
                <div>
                  <p>{storeSettings.phone}</p>
                  <p>+977 {storeSettings.whatsappNumber} (WhatsApp)</p>
                </div>
              </div>
              <div className="flex gap-sm items-center">
                <Mail className="w-4 h-4 text-secondary flex-shrink-0" />
                <span>{storeSettings.email}</span>
              </div>
              <div className="flex gap-sm items-start">
                <MapPin className="w-4 h-4 text-secondary flex-shrink-0 mt-0.5" />
                <span>{storeSettings.address}</span>
              </div>
            </div>
          </div>

          {/* Column 4: Store Location & Live Map placeholder */}
          <div>
            <h4 className="font-label-lg uppercase tracking-widest text-secondary font-bold mb-6">
              Store Location
            </h4>
            <div className="rounded-lg overflow-hidden h-40 bg-[#111318] relative border border-white/5">
              {/* Dynamic Styled map placeholder */}
              <div 
                className="w-full h-full bg-cover bg-center grayscale contrast-125" 
                style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD_EdTW642MBU5bxEW2ny7mPwh0i3V7aM1rXBssDx5HjQMDhJNMz4NtulIlrQpAadCShU78goomlcI9OtFcjmnWLmtCvJbxC_-h4_qcQ0EcXz4Q5k_IFsTKFRziGid9BE49SZuwilBsxlLi1oKb2e6OmkgvZsMFiWpntCUeZlsK6HAnn4TrSgimvkbJHk93eQYGy5sAzdNTo3HlRHz9dyrppp8IXpzZTpmM1XVPtlF5iQGcmqadfbknv--mx4TsLSIvGsAdIGy7aw')" }}
              />
              <div className="absolute inset-0 bg-black/40 hover:bg-transparent transition-colors flex items-center justify-center">
                <a 
                  className="px-4 py-2 bg-secondary text-black rounded-full text-xs font-bold shadow-lg flex items-center gap-2 transform hover:scale-105 active:scale-95 transition-all" 
                  href={`https://maps.google.com/?q=${encodeURIComponent(storeSettings.mapsQuery)}`} 
                  target="_blank" 
                  referrerPolicy="no-referrer"
                >
                  Open Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Base Strip */}
        <div className="border-t border-on-tertiary/10 pt-base flex flex-col md:flex-row justify-between items-center gap-md">
          <p className="text-body-sm text-on-tertiary/50">
            © 2026 {storeSettings.brandName}. Delivery across Nepal. All Rights Reserved.
          </p>
          <div className="flex items-center gap-md">
            <span className="text-body-sm text-on-tertiary/50">Payment Partners:</span>
            <div className="flex gap-sm opacity-50 text-on-tertiary">
              <CreditCard className="w-5 h-5" />
              <Landmark className="w-5 h-5" />
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
