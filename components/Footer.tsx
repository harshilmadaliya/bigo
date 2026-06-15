import Link from "next/link";
import React from "react";

import { FaLinkedinIn, FaXTwitter, FaInstagram } from "react-icons/fa6";

const info = [
  { label: "FAQ", link: "/faq" },
  { label: "Contact Us", link: "/contact" },
  { label: "Terms", link: "/terms" },
];

const socialInfo = [
  { label: "LinkedIn", link: "/faq", icon: <FaLinkedinIn size={18} /> },
  { label: "X", link: "/contact", icon: <FaXTwitter size={18} /> },
  { label: "Instagram", link: "/terms", icon: <FaInstagram size={18} /> },
];

const Footer = () => {
  return (
    <footer className="py-8">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex flex-wrap items-center justify-center gap-6 mb-5">
          {info.map((item, index) => (
            <Link
              key={index}
              href={item.link}
              className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors duration-200"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex justify-center gap-4 mb-5">
          {socialInfo.map((item, index) => (
            <Link
              key={index}
              href={item.link}
              className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-all duration-200"
            >
              {item.icon}
            </Link>
          ))}
        </div>

        <div className="flex justify-center">
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            &copy; 2026 DSA Tracker. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
