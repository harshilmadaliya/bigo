import { CFFormatedData } from "./CodeForcesDataTypes"
import { LeetCodeFromatedData } from "./LeetCodeDataTypes"

export type UserDataType = {
    userData : {
        codeforces : CFFormatedData
        leetcode : LeetCodeFromatedData
        userId : string
    }

}

