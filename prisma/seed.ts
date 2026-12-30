import prisma from "../app/lib/prisma";

async function main() {
  const services = [
    {
      name: "Individual Sickle Cell Genetic Education & Counselling",
      slug: "individual-genetic-education-and-counselling",
      description:
        "Specialised individual sickle cell genetic education and counselling to support informed health and reproductive decisions.",
      durationMinutes: 45,
      price: 10000,
      currency: "NGN",
      isActive: true,
    },
    {
      name: "Couples' Genetic Education & Counselling",
      slug: "couples-genetic-education-and-counselling",
      description:
        "Specialised couples' sickle cell genetic education and counselling to support informed reproductive decisions.",
      durationMinutes: 60,
      price: 20000,
      currency: "NGN",
      isActive: true,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }

  console.log("HYC services seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });