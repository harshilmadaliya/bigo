// import { getData } from "@/actions/testActions";
import TempComp from "@/components/TempComp";

const page = async () => {
  const loginUserId = 3;
  // const data = await getData(loginUserId);
  return (
    <>
      <div className="min-h-screen bg-zinc-50 text-black  dark:text-white transition-colors duration-200">
        <div className="min-h-screen flex items-center justify-center transition-colors duration-200">
          <h1 className="text-black dark:text-white text-3xl">
            {/* <TempComp data={data} loginUserId={loginUserId} /> */}
          </h1>
        </div>

      </div>
    </>
  );
};

export default page;
