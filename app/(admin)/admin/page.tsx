import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const MainPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return (
    <div>
      <p>{session?.user.name}</p>
    </div>
  );
};

export default MainPage;
