import React from "react";

const Footer = () => {
  return (
    <footer className="w-full border-t border-outline-variant py-8 bg-surface-container-low">
      <div className="flex flex-col sm:flex-row justify-between items-center px-6 md:px-10 gap-4 max-w-7xl mx-auto">
        <div className="text-base font-semibold text-on-surface">Unimeet</div>
        <div className="text-sm text-on-surface-variant">
          © {new Date().getFullYear()} Unimeet
        </div>
      </div>
    </footer>
  );
};

export default Footer;
