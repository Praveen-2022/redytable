import React from "react";

function Navbar() {
  return (
    <div className="w-full h-16 bg-white flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        <img src="/media/logo.jpg" alt="logo" width={100} height={100} />
      </div>
    </div>
  );
}

export default Navbar;
