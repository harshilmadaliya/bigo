import { relations } from "drizzle-orm";
import { bigint, integer, pgTable, serial, text, timestamp, unique, varchar , boolean, primaryKey } from "drizzle-orm/pg-core";




// In this table all registered User Entryy...
// export const registeredUserTable = pgTable("registeredUser", {
//   id: integer().primaryKey().generatedAlwaysAsIdentity(),
//   name: varchar({ length: 255 }).notNull(),
//   userId: varchar({length : 255}).notNull().unique(),
//   email: varchar({ length: 255 }).notNull().unique(),
//   imageUrl: varchar().notNull(),
//   createdAt : timestamp().defaultNow()
// });

export const registeredUsers = pgTable("registered_users", {
  id: serial("id").primaryKey(),

  email: text("email").notNull().unique(),
  userId: text("user_id").unique(), // username

  name: text("name"),
  imageUrl: text("image"),

  createdAt: timestamp("created_at").defaultNow(),
});


export const userDetails = pgTable("user_details", {
  email: text("email")
    .primaryKey()
    .references(() => registeredUsers.email, { onDelete: "cascade" }),

  name : text("name"),
  bio: text("bio"),
  
  country: text("country"),
  college: text("college"),
  degree: text("degree"),
  branch: text("branch"),

  imageUrl: text("image_url"),
  yearOfGraduation: text("year_of_graduation"),

  instagram: text("instagram"),
  linkedin: text("linkedin"),
  github: text("github"),
  twitter: text("twitter"),

  leetcodeProfile : text("leetcode_profile"),
  codeforcesProfile : text("codeforces_profile")
});



// Use Both LeetCode and Codeforces
export const platformProfiles = pgTable(
  "platform_profiles",
  {
    id: serial("id").primaryKey(),

    userEmail: text("user_email").references(
      () => registeredUsers.email,
      { onDelete: "cascade" }
    ),

    platform: text("platform"), // leetcode, codeforces
    handle: text("handle"),
    email: text("email"),

    isVerified: boolean("is_verified"),
    lastUpdatedAt: bigint("last_updated_at", { mode: "number" }),
  },
  (table) => ({
    uniqueUserPlatform: unique().on(table.userEmail, table.platform),
  })
);

// ==============================
// 📊 GLOBAL USER STATS (🔥 NEW)
// ==============================

export const userGlobalStats = pgTable("user_global_stats", {
  userEmail: text("user_email")
    .primaryKey()
    .references(() => registeredUsers.email, { onDelete: "cascade" }),

  totalSolved: integer("total_solved"),
  totalEasy: integer("total_easy"),
  totalMedium: integer("total_medium"),
  totalHard: integer("total_hard"),

  leetcodeRating: integer("leetcode_rating"),
  codeforcesRating: integer("codeforces_rating"),

  globalRating: integer("global_rating"), // ⭐ for ranking

  updatedAt: timestamp("updated_at").defaultNow(),
});


// ==============================
// 🤝 FRIEND SYSTEM
// ==============================

export const friendships = pgTable(
  "friendships",
  {
    id: serial("id").primaryKey(),

    requesterEmail: text("requester_email")
      .references(() => registeredUsers.email, { onDelete: "cascade" }),

    receiverEmail: text("receiver_email")
      .references(() => registeredUsers.email, { onDelete: "cascade" }),

    status: text("status"), // pending, accepted, rejected

    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    uniqueFriend: unique().on(
      table.requesterEmail,
      table.receiverEmail
    ),
  })
);


// ==============================
// ⚔️ BATTLE ROOM (OWNER BASED)
// ==============================

export const battleRooms = pgTable("battle_rooms", {
  id: serial("id").primaryKey(),

  ownerEmail: text("owner_email")
    .unique() // 🔥 one room per user
    .references(() => registeredUsers.email, { onDelete: "cascade" }),

  createdAt: timestamp("created_at").defaultNow(),
});

// ==============================
// 👥 BATTLE ROOM MEMBERS
// ==============================

export const battleRoomMembers = pgTable(
  "battle_room_members",
  {
    id: serial("id").primaryKey(),

    roomId: integer("room_id").references(() => battleRooms.id, {
      onDelete: "cascade",
    }),

    userEmail: text("user_email")
      .references(() => registeredUsers.email, { onDelete: "cascade" }),

    joinedAt: timestamp("joined_at").defaultNow(),
  },
  (table) => ({
    uniqueMember: unique().on(table.roomId, table.userEmail),
  })
);


// ==============================
// 📅 DAILY USER STATS (🔥 FAST)
// ==============================

export const dailyUserStats = pgTable("daily_user_stats", {
  id: serial("id").primaryKey(),

  userEmail: text("user_email")
    .references(() => registeredUsers.email, { onDelete: "cascade" }),

  date: text("date"), // YYYY-MM-DD

  submissions: integer("submissions"),
  problemsSolved: integer("problems_solved"),

  createdAt: timestamp("created_at").defaultNow(),
});


// Use Both LeetCode and Codeforces
// export const platformStats = pgTable("platform_stats", {
//   profileId: integer("profile_id")
//     .primaryKey()
//     .references(() => platformProfiles.id, { onDelete: "cascade" }),

//   currentRating: integer("current_rating"),
//   maxRating: integer("max_rating"),

//   rank: text("rank"),
//   maxRank: text("max_rank"),
//   badgeName: text("badge_name").array(),

//   titlePhoto: text("title_photo"),
// });

// Use Only LeetCode (Contest)
export const leetcodeContestStats = pgTable("leetcode_contest_stats", {
  profileId: integer("profile_id")
    .primaryKey()
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  contestAttend: integer("contest_attend"),
  contestRating: integer("contest_rating"),
  contestGlobalRanking: integer("contest_global_ranking"),
  totalParticipants: integer("total_participants"),
  contestTopPercentage: integer("contest_top_percentage"),

});

export const leetcodeContestsHistory = pgTable("leetcode_contests_history", {
  id: serial("id").primaryKey(),

  profileId: integer("profile_id")
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  title: text("title"), // "Weekly Contest 394"
  startTime: bigint("start_time", { mode: "number" }),

  ranking: integer("ranking"),
  rating: integer("rating"),

  problemsSolved: integer("problems_solved"),
  totalProblems: integer("total_problems"),

  finishTimeInSeconds: integer("finish_time"),

});


// Use Only CodeForces (Contest)
export const codeforcesContestStats = pgTable("codeforces_contest_stats", {
  profileId: integer("profile_id")
    .primaryKey()
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  contestsAttended: integer("contests_attended"),

  bestRank: integer("best_rank"),
  maxRating: integer("max_rating"),

  currentRating: integer("current_rating"),
  currentTitle: text("current_title"), 

});

export const codeforcesContestsHistory = pgTable("codeforces_contests_history", {
  id: serial("id").primaryKey(),

  profileId: integer("profile_id")
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  contestId: integer("contest_id"),
  contestName: text("contest_name"),

  rank: integer("rank"),

  ratingUpdateTimeSeconds: bigint("rating_update_time_seconds", {
    mode: "number",
  }),

  oldRating: integer("old_rating"),
  newRating: integer("new_rating"),

},
(table) => ({
  uniqueContest: unique().on(table.profileId, table.contestId),
}));



// Use Both LeetCode and Codeforces
export const topicStats = pgTable("topic_stats", {
  id: serial("id").primaryKey(),

  profileId: integer("profile_id").references(
    () => platformProfiles.id,
    { onDelete: "cascade" }
  ),

  topicName: text("topic_name"),
  topicQuestionSolvedCount: integer("topic_question_solved_count"),
});



// Use Only CodeForces
export const codeForcesQuestionStats = pgTable("codeForces_question_stats", {
  id: serial("id").primaryKey(),

  profileId: integer("profile_id").references(
    () => platformProfiles.id,
    { onDelete: "cascade" }
  ),

  total: integer("total"),
  rating: integer("rating"),
  solvedCount: integer("solved_count"),
});

// Use Only LeetCode
export const leetCodeQuestionStats = pgTable("leetCode_question_stats", {
  profileId: integer("profile_id")
    .primaryKey()
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  total: integer("total"),
  easy: integer("easy"),
  medium: integer("medium"),
  hard: integer("hard"),
});

// Use Both LeetCode and Codeforces
export const dailySubmissionActivity = pgTable("daily_submission_activity", {
  id: serial("id").primaryKey(),

  profileId: integer("profile_id").references(
    () => platformProfiles.id,
    { onDelete: "cascade" }
  ),

  timestamp: bigint("timestamp", { mode: "number" }),
  submissionCount: integer("submission_count"), 
}); 

// Use Both LeetCode and Codeforces
export const streakStats = pgTable("streak_stats", {
  profileId: integer("profile_id")
    .primaryKey()
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  maxStreak: integer("max_streak"),
  totalActiveDays: integer("total_active_days"),
});





// export const refreshLogs = pgTable(
//   "refresh_logs",
//   {
//     userEmail: text("user_email").notNull(),
//     platform: text("platform").notNull(),

//     lastRefresh: timestamp("last_refresh"),
//   },
//   (table) => ({
//     pk: primaryKey({ columns: [table.userEmail, table.platform] }),
//   })
// );

export const refreshLogs = pgTable("refresh_logs", {
  id: serial("id").primaryKey(), // simple unique id

  userEmail: text("user_email").notNull(),

  lastRefresh: timestamp("last_refresh").defaultNow(),
});


export const platformSnapshots = pgTable("platform_snapshots", {
  profileId: integer("profile_id")
    .primaryKey()
    .references(() => platformProfiles.id, { onDelete: "cascade" }),

  data: text("data").notNull(), // store JSON.stringify(data)

  updatedAt: timestamp("updated_at").defaultNow(),
});


// // import { relations } from "drizzle-orm";

export const platformProfileRelations = relations(
  platformProfiles,
  ({ one, many }) => ({

    leetcodeContestStats: one(leetcodeContestStats),
    leetcodeContestsHistory: many(leetcodeContestsHistory),
    codeforcesContestStats: one(codeforcesContestStats),
    codeforcesContestsHistory: many(codeforcesContestsHistory),

    topicStats: many(topicStats),
    codeForcesQuestionStats: many(codeForcesQuestionStats),
    leetCodeQuestionStats: one(leetCodeQuestionStats),

    dailySubmissionActivity: many(dailySubmissionActivity),
    // dailySolvedActivity: many(dailySolvedActivity),

    streakStats: one(streakStats),
    snapshot: one(platformSnapshots, {
      fields: [platformProfiles.id],
      references: [platformSnapshots.profileId],
    }),
  })
);



// export const todos = pgTable('todos' , {
//   id : integer().primaryKey().generatedAlwaysAsIdentity(),
//   title : varchar({length : 266}).notNull(),
//   userId : integer().references(() => registeredUserTable.id)
// })

// export const userRelaction = relations(registeredUserTable , ({many}) => ({
//   todos : many(todos)
// }))

// export const todoRelaction = relations(todos , ({one}) => ({
//   user : one(registeredUserTable , {
//     fields : [todos.userId] , 
//     references : [registeredUserTable.id]
//   }),
// }));



// import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const contests = pgTable("contests", {
  id: text("id").primaryKey(),
  platform: text("platform"),
  name: text("name"),
    startTime: timestamp("start_time"),
  duration: integer("duration"),
  url: text("url"),
});

export const meta = pgTable("meta", {
  key: text("key").primaryKey(),
  value: text("value"),
});


// Contect Us Message
export const contactUsMessages = pgTable("contact_us_message" , {
  id :  serial("id").primaryKey(),
  name : text("name").notNull(),
  email : text("email").notNull(),
  category : text("category").notNull(),
  msg : text("msg").notNull()
})