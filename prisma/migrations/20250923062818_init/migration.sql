-- CreateTable
CREATE TABLE "public"."my_admin" (
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "gender" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "my_admin_email_key" ON "public"."my_admin"("email");
