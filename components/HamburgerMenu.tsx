import { useState } from 'react';
import { Menu, X, Home, Search, Settings, Info } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from './ui/sheet';
import { Button } from './ui/button';

export function HamburgerMenu() {
  const [open, setOpen] = useState(false);

  const menuItems = [
    { icon: Home, label: 'Início', href: '#' },
    { icon: Search, label: 'Buscar', href: '#' },
    { icon: Settings, label: 'Configurações', href: '#' },
    { icon: Info, label: 'Sobre', href: '#' },
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-10 w-10 text-foreground hover:bg-accent/10">
          <Menu className="h-6 w-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle className="text-left">Menu</SheetTitle>
          <SheetDescription className="text-left">
            Navegue pelas opções do aplicativo ComMarília
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          {menuItems.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              className="w-full justify-start space-x-3 text-left"
              onClick={() => setOpen(false)}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}