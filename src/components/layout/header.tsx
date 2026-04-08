'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Menu, LogOut, Landmark, User, Download, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from './logo';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { ThemeToggle } from '../theme-toggle';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/advocates', label: 'Find an Advocate' },
  { href: '/recommendations', label: 'AI Recommendations' },
];

export function Header() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();
  const [isScrolled, setIsScrolled] = useState(false);
  const [hasAdvocateProfile, setHasAdvocateProfile] = useState(false);
  const [isAdvocateLoading, setIsAdvocateLoading] = useState(true);
  const [advocateId, setAdvocateId] = useState<string | null>(null);

  const isAdmin = user?.email === 'advocate@gmail.com';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (user && firestore) {
      setIsAdvocateLoading(true);
      const advocatesRef = collection(firestore, 'advocates');
      const q = query(advocatesRef, where('userId', '==', user.uid));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        if (!querySnapshot.empty) {
            const advocateDoc = querySnapshot.docs[0];
            setHasAdvocateProfile(true);
            setAdvocateId(advocateDoc.id);
        } else {
            setHasAdvocateProfile(false);
            setAdvocateId(null);
        }
        setIsAdvocateLoading(false);
      }, (error) => {
        console.error("Error fetching advocate profile status:", error);
        setHasAdvocateProfile(false);
        setAdvocateId(null);
        setIsAdvocateLoading(false);
      });

      return () => unsubscribe();
    } else if (!isUserLoading) {
      setHasAdvocateProfile(false);
      setAdvocateId(null);
      setIsAdvocateLoading(false);
    }
  }, [user, firestore, isUserLoading]);

  const handleSignOut = () => {
    if (auth) {
      signOut(auth);
    }
  };

  const handleSignOutAndCloseMenu = () => {
    handleSignOut();
    setMobileMenuOpen(false);
  };
  
  const advocateProfileHref = hasAdvocateProfile && advocateId ? `/advocates/${advocateId}` : '/advocates/create';
  const advocateProfileLabel = hasAdvocateProfile ? 'View Public Profile' : 'Become an Advocate';

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled
          ? "border-b bg-background/80 backdrop-blur-lg"
          : "border-transparent"
      )}
    >
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Left Side: Logo and Mobile Menu */}
        <div className="flex items-center">
          {/* Mobile Menu Trigger */}
          <div className="md:hidden mr-2">
            <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader className="sr-only">
                  <SheetTitle>Menu</SheetTitle>
                  <SheetDescription>
                    Main application menu. Contains navigation links, user authentication options, and theme settings.
                  </SheetDescription>
                </SheetHeader>
                <Link href="/" className="mb-8 flex items-center space-x-2" onClick={() => setMobileMenuOpen(false)}>
                  <Logo />
                </Link>
                <nav className="grid gap-6 text-lg font-medium">
                  {navLinks.map((link) => (
                      <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                          'flex items-center gap-4 px-2.5',
                          pathname === link.href
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                      >
                      {link.label}
                      </Link>
                  ))}
                  {isAdmin && (
                     <Link
                      href="/admin"
                      className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <ShieldCheck className="h-5 w-5" />
                      Admin Panel
                    </Link>
                  )}
                  <hr/>
                  {(isUserLoading || isAdvocateLoading) ? (
                    <>
                      <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                      <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                      <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                    </>
                  ) : user ? (
                    <>
                      <Link href="/profile" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                        <User className="h-5 w-5" />
                        Profile
                      </Link>
                      <Link href={advocateProfileHref} className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                        <Landmark className="h-5 w-5" />
                        {advocateProfileLabel}
                      </Link>
                      <button onClick={handleSignOutAndCloseMenu} className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground text-left">
                        <LogOut className="h-5 w-5" />
                        Log Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
                      <Link href="/signup" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
                    </>
                  )}
                  <div className="absolute bottom-4 right-4">
                    <ThemeToggle />
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
          
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Logo />
          </Link>
        </div>

        {/* Right Side: Navigation and Auth (Desktop) */}
        <div className="hidden items-center space-x-6 md:flex">
          <nav className="flex items-center space-x-6 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'transition-colors hover:text-foreground',
                  pathname === link.href
                    ? 'text-foreground font-medium'
                    : 'text-foreground/60'
                )}
              >
                {link.label}
              </Link>
            ))}
             {isAdmin && (
              <Link href="/admin" className="transition-colors hover:text-foreground text-foreground/60">
                Admin Panel
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-2 border-l pl-6">
            <ThemeToggle />
            {(isUserLoading || isAdvocateLoading) ? (
              <div className="h-10 w-48 animate-pulse rounded-md bg-muted" />
            ) : user ? (
              <>
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/profile" aria-label="Profile">
                        <User className="h-5 w-5" />
                    </Link>
                </Button>
                <Button variant="ghost" size="icon" asChild>
                  <Link href={advocateProfileHref} aria-label={advocateProfileLabel}>
                    <Landmark className="h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Log out">
                  <LogOut className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Log In</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Sign Up</Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    toast({
                      title: "Add to Home Screen",
                      description: "For an app-like experience, use your browser's 'Add to Home Screen' option.",
                    });
                  }}
                  aria-label="Download App"
                >
                  <Download className="h-5 w-5" />
                </Button>
              </>
            )}
          </div>
        </div>

      </div>
    </header>
  );
}
