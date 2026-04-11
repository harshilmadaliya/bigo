// import { getCodeForcesProblems, getUserSubmissions } from "@/utils/cache";
import { NextRequest, NextResponse } from "next/server";

// let submissionsData = null as any;

export async function POST(req: NextRequest, res: NextResponse) {
  const body = await req.json();

  const { handle, rating } = body;

  try {
    // const problems = await getCodeForcesProblems();
    // const submissions = await getUserSubmissions(handle);
    // console.log(problems[0]);

    const problemsMap = new Map();

    // Make each problem unique via{(Contest+index)(2218-G)} And Store like key value pair in that value is Object other content
    // submissions.forEach((p: any) =>
    //   problemsMap.set(`${p.problem.contestId}-${p.problem.index}`, p),
    // );
    
    // 3. Get solved problems (OK verdict)
    const solvedSet = new Set();
    
    // submissions.forEach((sub: any) => {
    //   if (sub.verdict === "OK") {
    //     const key = `${sub.problem.contestId}-${sub.problem.index}`;
    //     solvedSet.add(key);
    //   }
    // });
    
    // 4. Filter by rating in solved Problem
    const filtered = [] as any;
    
    solvedSet.forEach((key) => {
      const problem = problemsMap.get(key);
      if (problem && problem.problem.rating === rating) {
        filtered.push(problem);
      }
    });

    return NextResponse.json(
      { message: "All ok", problemSet: filtered },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
