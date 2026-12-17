import { Smartphone, Monitor } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-white/5 bg-dark-900/60 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25">
            <Smartphone className="w-5 h-5 text-white absolute -left-0.5" />
            <Monitor className="w-4 h-4 text-white/90 absolute right-0.5 bottom-0.5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight">APK2EXE</span>
            <span className="ml-2 text-xs text-gray-500 font-medium">Converter</span>
          </div>
        </div>
        <div className="text-xs text-gray-500 hidden sm:block">
          Free • Secure • No account required
        </div>
      </div>
    </header>
  );
}
