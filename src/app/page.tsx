//import { getDbUserId } from "@/actions/user.action";
import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

export default async function Home() {
  const user = await currentUser();
  return (
    <div className="m-4">
     <h1> Home Page </h1>
    </div>
  );
}
