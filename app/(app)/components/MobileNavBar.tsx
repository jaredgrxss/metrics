"use client";

import { useState } from "react";
import Image from "next/image";
import NavLinks from "./NavLinks";

export default function MobileNavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="relative md:hidden">
      {/* Mobile Bar */}
      <div className="flex p-1 items-center justify-between cursor-pointer">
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
          className="flex size-10 items-center justify-center"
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
      {menuOpen && (
        <div className="absolute inset-x-0 top-full bg-black">
          <NavLinks />
        </div>
      )}
    </header>
  );
}
