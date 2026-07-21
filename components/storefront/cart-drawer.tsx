"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCartUi } from "@/lib/store/cart-ui";

export function CartDrawer({ children }: { children: React.ReactNode }) {
  const isOpen = useCartUi((s) => s.isOpen);
  const setOpen = (open: boolean) => {
    if (open) useCartUi.getState().open();
    else useCartUi.getState().close();
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your Bag</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
