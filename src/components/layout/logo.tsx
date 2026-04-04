import { Scale } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-3" aria-label="Advocate Connect home">
      <div className="bg-primary p-1.5 rounded-lg flex items-center justify-center">
        <Scale className="h-6 w-6 text-primary-foreground" />
      </div>
      <span className="text-xl font-bold tracking-tight">
        <span className="text-foreground">Advocate</span>
        <span className="font-medium text-primary">Connect</span>
      </span>
    </div>
  );
}
