'use client';

import { ClientYear } from '@/components/client-year';
import { cn } from '@/lib/utils';

export function Footer() {
  return (
    <footer
      className={cn(
        "sticky bottom-0 z-50 w-full border-t bg-background/80 backdrop-blur-lg"
      )}
    >
      <div className="container mx-auto flex h-14 items-center justify-center px-4 text-center text-sm text-muted-foreground">
        <p>&copy; <ClientYear /> Advocate Connect. All rights reserved. | Created by Sujan Tandale</p>
      </div>
    </footer>
  );
}
