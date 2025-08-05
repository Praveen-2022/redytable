import Link from "next/link";

function page() {
  return (
    <div className="w-screen min-h-screen flex flex-col items-center bg-white gap-20">
      <img
        src="/media/restaurant/coverImg.jpg"
        className="h-[60vh] w-full object-cover rounded-b-[10vw]"
      />
      <div className="w-full flex flex-col items-center gap-5 text-xl">
        <Link href="/restaurant/requirements">
          <button className="bg-[#2e1a58] w-100 text-white px-4 py-2 rounded-md">
            Register your Restaurant and Cafe
          </button>
        </Link>
        <Link href="/auth?referrer=/restaurant">
          <button className="bg-[#A084CA] w-100 text-white px-4 py-2 rounded-md">
            Login
          </button>
        </Link>
      </div>
    </div>
  );
}
export default page;
