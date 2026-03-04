/*
  Warnings:

  - The values [CLUB_POST] on the enum `ContextType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `budgetType` on the `BudgetCycle` table. All the data in the column will be lost.
  - You are about to drop the column `budgetType` on the `UserProfile` table. All the data in the column will be lost.
  - You are about to drop the column `notifyClubPosts` on the `UserProfile` table. All the data in the column will be lost.
  - You are about to drop the `Club` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ClubEvent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ClubMembership` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ClubPost` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EventAttendee` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PostComment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PostLike` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PostShare` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `StudioDraft` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "PostType" AS ENUM ('INTEREST', 'EDUCATION', 'EVENT', 'POSTER');

-- CreateEnum
CREATE TYPE "ReactionType" AS ENUM ('LIKE');

-- AlterEnum
BEGIN;
CREATE TYPE "ContextType_new" AS ENUM ('EVENT_POST', 'MEDIA_POST', 'CAMPUS_NEWS', 'TRENDING');
ALTER TABLE "ShortTermContextItem" ALTER COLUMN "type" TYPE "ContextType_new" USING ("type"::text::"ContextType_new");
ALTER TYPE "ContextType" RENAME TO "ContextType_old";
ALTER TYPE "ContextType_new" RENAME TO "ContextType";
DROP TYPE "ContextType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "ClubEvent" DROP CONSTRAINT "ClubEvent_clubId_fkey";

-- DropForeignKey
ALTER TABLE "ClubEvent" DROP CONSTRAINT "ClubEvent_createdById_fkey";

-- DropForeignKey
ALTER TABLE "ClubMembership" DROP CONSTRAINT "ClubMembership_clubId_fkey";

-- DropForeignKey
ALTER TABLE "ClubMembership" DROP CONSTRAINT "ClubMembership_userId_fkey";

-- DropForeignKey
ALTER TABLE "ClubPost" DROP CONSTRAINT "ClubPost_authorId_fkey";

-- DropForeignKey
ALTER TABLE "ClubPost" DROP CONSTRAINT "ClubPost_clubId_fkey";

-- DropForeignKey
ALTER TABLE "EventAttendee" DROP CONSTRAINT "EventAttendee_eventId_fkey";

-- DropForeignKey
ALTER TABLE "EventAttendee" DROP CONSTRAINT "EventAttendee_userId_fkey";

-- DropForeignKey
ALTER TABLE "PostComment" DROP CONSTRAINT "PostComment_postId_fkey";

-- DropForeignKey
ALTER TABLE "PostComment" DROP CONSTRAINT "PostComment_userId_fkey";

-- DropForeignKey
ALTER TABLE "PostLike" DROP CONSTRAINT "PostLike_postId_fkey";

-- DropForeignKey
ALTER TABLE "PostLike" DROP CONSTRAINT "PostLike_userId_fkey";

-- DropForeignKey
ALTER TABLE "PostShare" DROP CONSTRAINT "PostShare_postId_fkey";

-- DropForeignKey
ALTER TABLE "PostShare" DROP CONSTRAINT "PostShare_userId_fkey";

-- DropForeignKey
ALTER TABLE "StudioDraft" DROP CONSTRAINT "StudioDraft_clubId_fkey";

-- DropForeignKey
ALTER TABLE "StudioDraft" DROP CONSTRAINT "StudioDraft_userId_fkey";

-- AlterTable
ALTER TABLE "BudgetCycle" DROP COLUMN "budgetType",
ADD COLUMN     "overspentAmount" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "MealPlanSlot" ADD COLUMN     "consumedAt" TIMESTAMP(3),
ADD COLUMN     "isConsumed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "UserProfile" DROP COLUMN "budgetType",
DROP COLUMN "notifyClubPosts",
ADD COLUMN     "bio" TEXT,
ADD COLUMN     "clubDomain" "ClubDomain",
ADD COLUMN     "clubName" TEXT,
ADD COLUMN     "notifyMediaPosts" BOOLEAN NOT NULL DEFAULT true;

-- DropTable
DROP TABLE "Club";

-- DropTable
DROP TABLE "ClubEvent";

-- DropTable
DROP TABLE "ClubMembership";

-- DropTable
DROP TABLE "ClubPost";

-- DropTable
DROP TABLE "EventAttendee";

-- DropTable
DROP TABLE "PostComment";

-- DropTable
DROP TABLE "PostLike";

-- DropTable
DROP TABLE "PostShare";

-- DropTable
DROP TABLE "StudioDraft";

-- DropEnum
DROP TYPE "ContentTone";

-- DropEnum
DROP TYPE "DraftType";

-- DropEnum
DROP TYPE "EventStatus";

-- DropEnum
DROP TYPE "MemberRole";

-- DropEnum
DROP TYPE "MembershipStatus";

-- DropEnum
DROP TYPE "PostStatus";

-- DropEnum
DROP TYPE "PosterStyle";

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "type" "PostType" NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "imageUrl" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "reactionCount" INTEGER NOT NULL DEFAULT 0,
    "commentCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reaction" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ReactionType" NOT NULL DEFAULT 'LIKE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Reaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comment" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Follow" (
    "id" TEXT NOT NULL,
    "followerId" TEXT NOT NULL,
    "followingId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Follow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isRead" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Post_authorId_idx" ON "Post"("authorId");

-- CreateIndex
CREATE INDEX "Post_type_createdAt_idx" ON "Post"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Reaction_postId_idx" ON "Reaction"("postId");

-- CreateIndex
CREATE UNIQUE INDEX "Reaction_postId_userId_key" ON "Reaction"("postId", "userId");

-- CreateIndex
CREATE INDEX "Comment_postId_createdAt_idx" ON "Comment"("postId", "createdAt");

-- CreateIndex
CREATE INDEX "Follow_followerId_idx" ON "Follow"("followerId");

-- CreateIndex
CREATE INDEX "Follow_followingId_idx" ON "Follow"("followingId");

-- CreateIndex
CREATE UNIQUE INDEX "Follow_followerId_followingId_key" ON "Follow"("followerId", "followingId");

-- CreateIndex
CREATE INDEX "Message_senderId_receiverId_idx" ON "Message"("senderId", "receiverId");

-- CreateIndex
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Follow" ADD CONSTRAINT "Follow_followingId_fkey" FOREIGN KEY ("followingId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
