export interface UserData {
  userId: string;
  leetcode: {
    leetcodeContestStats: {
      contestAttend: number;
      contestRating: number;
      contestGlobalRanking: number;
      totalParticipants: number;
      contestTopPercentage: number;
    };
    leetcodeContestsHistory: {
      title: string;
      startTime: number;
      ranking: number;
      rating: number;
      problemsSolved: number;
      totalProblems: number;
      finishTimeInSeconds: number;
    }[];
    topicStats: Record<string, number>;
    leetCodeQuestionStats: { total: number; easy: number; medium: number; hard: number };
    dailySubmissionActivity: Record<string, number>;
    streakStats: { maxStreak: number; totalActiveDays: number };
  };
  codeforces: {
    codeforcesContestStats: {
      contestsAttended: number;
      bestRank: number;
      maxRating: number;
      currentRating: number;
      currentTitle: string;
    };
    codeforcesContestsHistory: {
      contestId: number;
      contestName: string;
      rank: number;
      ratingUpdateTimeSeconds: number;
      oldRating: number;
      newRating: number;
    }[];
    topicStats: Record<string, number>;
    codeForcesQuestionStats: { rating: number; solvedCount: number; total: number }[];
    dailySubmissionActivity: Record<string, number>;
    streakStats: { maxStreak: number; totalActiveDays: number };
  };
}

export interface UserDetails {
  email: string;
  name: string;
  bio: string;
  country: string;
  college: string;
  degree: string;
  branch: string;
  imageUrl: string;
  yearOfGraduation: string;
  instagram: string;
  linkedin: string;
  github: string;
  twitter: string;
  leetcodeProfile: string;
  codeforcesProfile: string;
  createdAt: string;
}

export interface FriendSummary {
  id: string;
  name: string;
  avatarUrl?: string;
  email?: string;
  status: 'online' | 'offline';
  lastActiveLabel?: string;
}

// Incoming request — someone else sent this to the profile owner.
export interface FriendRequest {
  id: string;
  name: string;
  avatarUrl?: string;
  fromEmail?: string;
  userId?: string;
  codeforcesRating?: number;
  leetcodeSolved?: number;
}

// Outgoing request — the profile owner sent this to someone else and it's
// still awaiting a response.
export interface SentFriendRequest {
  id: string;
  name: string;
  avatarUrl?: string;
  toEmail?: string;
  userId?: string;
  codeforcesRating?: number;
  leetcodeSolved?: number;
}

export interface FriendsData {
  friends: FriendSummary[];
  pendingRequests: FriendRequest[];
  sentRequests: SentFriendRequest[];
}