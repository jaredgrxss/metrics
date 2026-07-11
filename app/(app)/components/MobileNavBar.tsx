"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import NavLinks from "./NavLinks";
import SignOutButton from "@/features/auth/components/SignOutButton";

export default function MobileNavBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-50 bg-white/95 backdrop-blur md:hidden">
      {/* Mobile Bar */}
      <div className="flex h-14 items-center justify-between px-1">
        {/* Logo */}
        <Image
          src="/metrics-m.svg"
          alt="Company Logo"
          width={40}
          height={40}
          className=""
        />

        {/* Burger */}
        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-black/[0.03] active:bg-black/[0.06]"
        >
          <span className="relative h-4 w-5">
            <span
              className={`absolute left-0 top-0 h-0.5 w-5 rounded-full bg-black/70 transition-transform duration-200 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-[7px] h-0.5 w-4 rounded-full bg-black/70 transition-opacity duration-200 ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute bottom-0 left-0 h-0.5 w-5 rounded-full bg-black/70 transition-transform duration-200 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile Menu  */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="absolute inset-x-0 top-full z-50 origin-top overflow-hidden rounded-b-2xl border-b border-black/10 bg-white p-3 shadow-lg shadow-black/5"
            onClick={() => setMenuOpen(false)}
            initial={{ opacity: 0, scaleY: 0.96 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <NavLinks />
            <div className="mt-3 border-t border-black/10 pt-3">
              <SignOutButton />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
