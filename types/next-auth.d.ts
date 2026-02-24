import NextAuth, { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"
import { Role } from "@prisma/client" // Import Enum Role dari Prisma

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: Role
      companyId?: string | null
    } & DefaultSession["user"]
  }

  interface User {
    role: Role
    companyId?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role
    companyId?: string | null
  }
}