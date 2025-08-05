import Link from "next/link";
import React from "react";

function page() {
  return (
    <div className="w-screen min-h-screen flex flex-col gap-20 items-center justify-center">
      <div
        className="w-[45vw] px-8 py-12 bg-[#F4F3F8] text-[#2E1A58] rounded-lg -mt-20"
        style={{
          filter: "drop-shadow(0px 4px 4px rgba(46, 26, 88, 0.35))",
        }}
      >
        <h3 className="text-3xl font-bold text-center">
          Get started with Redytable
        </h3>
        <p className="text-sm text-center text-lg mt-3 mb-16">
          Please keep your documents ready
        </p>
        <ul className="flex flex-col gap-12 text-lg">
          <li className="flex items-center gap-2">
            <img src="/svg/stars.svg" alt="" />
            <span>FSSAI License Copy</span>
          </li>
          <li className="flex items-center gap-2">
            <img src="/svg/stars.svg" alt="" />
            <span>PAN Card Copy</span>
          </li>
          <li className="flex items-center gap-2">
            <img src="/svg/stars.svg" alt="" />
            <span>Bank Details</span>
          </li>
          <li className="flex items-center gap-2">
            <img src="/svg/stars.svg" alt="" />
            <span>Your Restaurant Menu</span>
          </li>
        </ul>
      </div>
      <Link
        href="/restaurant/registeration"
        className="bg-[#2e1a58] text-white px-5 py-3 rounded-md"
      >
        Start Now
      </Link>
    </div>
  );
}

export default page;
