import { relations } from "drizzle-orm";
import { integer, pgTable, varchar } from "drizzle-orm/pg-core";





export const usersTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  age: integer().notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
});



export const todos = pgTable('todos' , {
  id : integer().primaryKey().generatedAlwaysAsIdentity(),
  title : varchar({length : 266}).notNull(),
  userId : integer().references(() => usersTable.id)
})

export const userRelaction = relations(usersTable , ({many}) => ({
  todos : many(todos)
}))

export const todoRelaction = relations(todos , ({one}) => ({
  user : one(usersTable , {
    fields : [todos.userId] , 
    references : [usersTable.id]
  }),
}));