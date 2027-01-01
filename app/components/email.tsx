"use client";

import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { IconCircleCheckFilled, IconMailFilled } from "@tabler/icons-react";
import { play } from "cuelume";

import { CONTACT_EMAIL } from "@/lib/site";

export default function Email() {
  const [click, setClick] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      play("success", { emphasis: "subtle" });
      setClick(true);

      setTimeout(() => setClick(false), 2000);
    } catch (err) {
      play("error", { emphasis: "subtle" });
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy email address"
            className="cursor-pointer active:scale-[0.97] hover:scale-105 transition"
          >
            <div className="group flex gap-2 items-center">
              <span className="relative w-6 h-6 text-neutral-600 dark:text-neutral-400">
                <IconCircleCheckFilled
                  aria-hidden="true"
                  className={
                    "absolute inset-0 w-6 h-6 transition-all duration-150 ease-out " +
                    (click ? "opacity-100" : "opacity-0")
                  }
                />
                <IconMailFilled
                  aria-hidden="true"
                  className={
                    "absolute inset-0 w-6 h-6 transition-all duration-150 ease-out " +
                    (click ? "opacity-0" : "opacity-100")
                  }
                />
              </span>
            </div>
          </button>
        }
      />

      <TooltipContent side="bottom">
        <p>{CONTACT_EMAIL}</p>
      </TooltipContent>
    </Tooltip>
  );
}
