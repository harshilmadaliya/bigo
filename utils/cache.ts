import axios from "axios";

const cache = new Map();
const pending = new Map();
const TTL =  process.env.NEXT_PUBLIC_COOLDOWN_TIME as any; // CoolDown Time

export async function getCodeforcesData(handle: string) {
  const key = `cf:${handle}`;
  const now = Date.now();

  // ✅ 1. Return cached data if not expired
  if (cache.has(key)) {
    const { data, expiry } = cache.get(key);

    if (now < expiry) {
      console.log("This is from caching...")
      return data;
    }
  }

  // ✅ 2. If request already running → wait for it
  if (pending.has(key)) {
    return pending.get(key);
  }

  console.log("This is from new Fetcing...")
  // 🔹 3. Create API request
  const promise = (async () => {
    const [ratingRes, statusRes] = await Promise.all([
      axios.get(`https://codeforces.com/api/user.rating?handle=${handle}`),
      axios.get(`https://codeforces.com/api/user.status?handle=${handle}`),
    ]);
    const data = {
      ratingData: ratingRes.data.result || [],
      submissions: statusRes.data.result || [],
    };
    // ✅ Save in cache
    cache.set(key, {
      data,
      expiry: Date.now() + TTL,
    });

    return data;
  })();
  // 🔥 store running request
  pending.set(key, promise);

  // wait result
  const result = await promise;

  // 🔥 remove after done
  pending.delete(key);

  return result;
}

// =======================
// 🟡 LEETCODE
// =======================
export async function getLeetCodeData(username: string) {
  const key = `lc:${username}`;
  const now = Date.now();

  // ✅ 1. Return cached data
  if (cache.has(key)) {
    const { data, expiry } = cache.get(key);

    if (now < expiry) {
      console.log("This is from caching...")
      return data;
    }
  }

  // ✅ wait if already fetching
  if (pending.has(key)) {
    return pending.get(key);
  }

  // 🔹 2. Fetch fresh data (GraphQL)
  const query = `
    query getUserData($username: String!) {
      matchedUser(username: $username) {
        username

        submitStats {
          acSubmissionNum {
            difficulty
            count
          }
        }

        tagProblemCounts {
          fundamental { tagName problemsSolved }
          intermediate { tagName problemsSolved }
          advanced { tagName problemsSolved }
        }

        userCalendar {
          submissionCalendar
        }
      }

      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        topPercentage
      }

      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        problemsSolved
        totalProblems
        finishTimeInSeconds
        contest {
          title
          startTime
        }
      }
    }
  `;
  console.log("This is from new Fetcing...")
  const promise = (async () => {
    const res = await axios.post("https://leetcode.com/graphql", {
      query,
      variables: { username },
    });

    const data = res.data.data;

    // ✅ 3. Store in cache
    cache.set(key, {
      data,
      expiry: now + TTL,
    });

    return data;
  })();

  pending.set(key, promise);

  const result = await promise;
  pending.delete(key);

  return result;
}
