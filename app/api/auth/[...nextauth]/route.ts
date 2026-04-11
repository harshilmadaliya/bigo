import { authOpctions } from "@/lib/auth";
import NextAuth from "next-auth";

 const handler  = NextAuth(authOpctions);

export {handler as GET, handler as POST}

// export default NextAuth(authOpctions)