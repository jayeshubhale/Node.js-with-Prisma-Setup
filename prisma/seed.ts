import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
      console.log('✅ Seeding start');

      await prisma.my_admin.create({
            data: {
                  firstName: "MplusSoft",
                  lastName: "Tech",
                  email: "mplussoft@example.com",
                  gender: "male",
            },
      });

      await prisma.my_student.createMany({
            data: [
                  { firstName: "John", lastName: "Doe", email: "john@example.com", gender: "Male" },
                  { firstName: "Jane", lastName: "Smith", email: "jane@example.com", gender: "Female" },
            ],
      });
      console.log('✅ Seeding complete');
}

main()
      // .then(() => console.log("Seeding completed ✅"))
      .catch((e) => {
            console.error(e);
            process.exit(1);
      })
      .finally(async () => {
            await prisma.$disconnect();
            console.log('✅ Seeding closed');

      });


// npx prisma db seed