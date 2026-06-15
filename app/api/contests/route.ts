import { getContestsService } from "@/actions/contestService";
// import { saveToSession } from "@/utils/session";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const data = await getContestsService();
    
    return NextResponse.json({data} , {status : 200});
  } catch (error : any) {
    return NextResponse.json({error : error} , {status : 500})
  }

//   await saveToSession(data);

}
