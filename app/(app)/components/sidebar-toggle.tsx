"use client";

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function SidebarToggle() {
  const { state, isMobile, openMobile } = useSidebar();

  const isOpen = isMobile ? openMobile : state === "expanded";

  return (
    <Tooltip>
      <TooltipTrigger render={<SidebarTrigger size="lg" />} />
      <TooltipContent>
        <p>{isOpen ? "Close navigation" : "Open navigation"}</p>
      </TooltipContent>
    </Tooltip>
  );
}
