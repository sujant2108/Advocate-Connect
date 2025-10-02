import { Gavel } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center justify-center gap-2" aria-label="LawyerLink home">
      <Gavel className="h-6 w-6 text-primary" />
      <span className="font-headline text-xl font-bold">LawyerLink</span>
    </div>
  );
}
