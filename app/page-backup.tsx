
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FCEFDE]">
      {/* Navigation Bar */}
      <nav className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10">
        <div className="flex items-center gap-3">
          <Image
            src="/HYC-Logo.jpg"
            alt="H.Y. Consult Limited Logo"
            width={65}
            height={65}
            priority
            className="mix-blend-multiply"
          />
          <span className="text-lg font-bold text-[#680105]">
            H.Y. Consult
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-[#680105]">
          <Link href="/" className="hover:underline">Home</Link>
          <a href="#about" className="hover:underline">About HYC</a>
          <a href="#services" className="hover:underline">Our Services</a>
          <a href="#contact" className="hover:underline">Contact</a>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="/client-login"
            className="rounded-lg border border-[#680105] px-4 py-2 text-sm font-semibold text-[#680105] hover:bg-[#680105] hover:text-white"
          >
            Client Login
          </a>
          <a
            href="/staff-login"
            className="rounded-lg bg-[#680105] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4d0004]"
          >
            Staff Login
          </a>
        </div>
      </nav>

      {/* Homepage Welcome Section */}
      <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 py-16 text-center">
        <Image
          src="/HYC-Logo.jpg"
          alt="H.Y. Consult Limited Logo"
          width={380}
          height={380}
          priority
          className="mix-blend-multiply"
        />

        <h1 className="mt-4 text-3xl font-bold text-[#680105] md:text-4xl">
          Welcome to Healthy You Consult
        </h1>

        <p className="mt-3 text-xl italic text-[#680105] font-[family-name:var(--font-playfair)] md:text-2xl">
          Knowledge for Today. Confidence for Tomorrow.
        </p>
      </section>

      {/* About HYC Section */}
      <section id="about" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-6xl">

          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-[#680105] md:text-4xl">
              About Healthy You Consult
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-lg font-medium leading-8 text-[#292524]">
              Healthy You Consult (HYC) is dedicated exclusively to
              sickle cell disease. We empower individuals, couples,
              families and communities through expert genetic counselling,
              education, advocacy and support.
            </p>
          </div>

          {/* Vision and Mission */}
          <div className="grid gap-8 md:grid-cols-2">

            <div className="rounded-2xl bg-[#FCEFDE] p-8">
              <h3 className="mb-4 text-2xl font-bold text-[#680105]">
                Our Vision
              </h3>
              <p className="text-base font-medium leading-8 text-[#292524]">
                To create a world where individuals and families affected
                by sickle cell disease are empowered with knowledge,
                supported with compassion, and equipped to make informed
                health decisions and live healthier, more fulfilling lives.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FCEFDE] p-8">
              <h3 className="mb-4 text-2xl font-bold text-[#680105]">
                Our Mission
              </h3>
              <p className="text-base font-medium leading-8 text-[#292524]">
                Healthy You Consult is dedicated to providing accessible,
                expert genetic counselling, evidence-based sickle cell
                education, advocacy and support to individuals and families
                living with or affected by sickle cell disease. Through
                compassionate personalised services, community engagement
                and strategic partnerships, we seek to promote informed
                health decisions, reduce stigma, strengthen support systems
                and improve quality of life.
              </p>
            </div>

          </div>

          {/* Strategic Objectives */}
          <div className="mt-20">
            <div className="mb-10 text-center">
              <h3 className="text-3xl font-bold text-[#680105]">
                Our Strategic Objectives
              </h3>
              <p className="mt-3 text-gray-600">
                Our commitment to advancing sickle cell education,
                empowerment and support.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {[
                {
                  title: "Expert Genetic Counselling",
                  description: "Provide accessible expert genetic counselling and education to individuals, couples and families affected by or at risk of SCD."
                },
                {
                  title: "Sickle Cell Education",
                  description: "Improve understanding of SCD, inheritance, prevention, management and informed health decisions."
                },
                {
                  title: "Awareness and Stigma Reduction",
                  description: "Challenge misconceptions, discrimination and stigma associated with SCD."
                },
                {
                  title: "Family and Community Empowerment",
                  description: "Equip families, caregivers and communities with knowledge and practical support."
                },
                {
                  title: "Sickle Cell Advocacy",
                  description: "Promote the rights, dignity, inclusion and improved healthcare experiences of people living with SCD."
                },
                {
                  title: "Research and Knowledge Advancement",
                  description: "Support SCD research, innovation and the translation of scientific evidence into accessible information."
                },
                {
                  title: "Strategic Partnerships",
                  description: "Collaborate with healthcare institutions, researchers, advocacy groups and other SCD stakeholders."
                },
                {
                  title: "Sustainable Service Delivery",
                  description: "Develop innovative digital platforms, programmes and sustainable services that expand access to quality SCD education and counselling."
                }
              ].map((objective, index) => (
                <div
                  key={objective.title}
                  className="rounded-xl border border-[#EAD9C5] p-6 transition hover:shadow-md"
                >
                  <span className="text-sm font-bold text-[#680105]">
                    OBJECTIVE {String(index + 1).padStart(2, "0")}
                  </span>
                  <h4 className="mb-3 mt-3 text-lg font-bold text-[#680105]">
                    {objective.title}
                  </h4>
                  <p className="text-sm leading-7 text-gray-700">
                    {objective.description}
                  </p>
                </div>
              ))}

            </div>
          </div>

        </div>
      </section>

      {/* Our Services Section */}
      <section id="services" className="bg-[#FCEFDE] px-6 py-20">
        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-[#680105] md:text-4xl">
              Our Services
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-lg font-medium leading-8 text-[#292524]">
              We provide specialised sickle cell education, genetic
              counselling and family support to help individuals
              and families make informed decisions.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                title: "Individual Sickle Cell Genetic Education and Counselling",
                description: "A personalised one-to-one session to understand sickle cell disease, haemoglobin genotypes, inheritance and informed health decisions.",
                duration: "45 minutes",
                price: "₦10,000"
              },
              {
                title: "Couples' Genetic Education and Counselling",
                description: "A supportive session for couples seeking to understand their genotypes, inheritance patterns and reproductive health considerations.",
                duration: "60 minutes",
                price: "₦20,000"
              },
              {
                title: "Individual Family Sickle Cell Education and Support",
                description: "A family-focused session designed to strengthen understanding, communication and practical support for living with sickle cell disease.",
                duration: "60 minutes",
                price: "₦15,000"
              },
              {
                title: "Group Family Sickle Cell Education and Support",
                description: "An interactive group learning experience where families gain knowledge, share experiences and develop stronger support networks.",
                duration: "60 minutes",
                price: "₦5,000 per participant"
              }
            ].map((service, index) => (
              <div
                key={service.title}
                className="flex flex-col rounded-2xl border border-[#EAD9C5] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >

                <h3 className="mb-4 mt-4 text-xl font-bold leading-7 text-[#680105]">
                  {service.title}
                </h3>

                <p className="flex-grow text-base font-medium leading-7 text-[#292524]">
                  {service.description}
                </p>

                <div className="mt-6 border-t border-[#EAD9C5] pt-5">
                  <p className="font-semibold text-[#292524]">
                    Duration: {service.duration}
                  </p>
                  <p className="mt-2 text-xl font-bold text-[#680105]">
                    {service.price}
                  </p>
                </div>

                <a
                  href="/client-login"
                  className="mt-6 block rounded-lg bg-[#680105] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#4d0004]"
                >
                  Book a Session
                </a>
              </div>
            ))}

          </div>
        </div>
      </section>

            {/* Contact HYC Section */}
      <section id="contact" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-4xl text-center">

          <h2 className="text-3xl font-bold text-[#680105] md:text-4xl">
            Talk to us
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg font-medium leading-8 text-[#292524]">
            Do you have questions about our sickle cell education,
            genetic counselling or family support services?
            We would be happy to hear from you.
          </p>

          <a
            href="https://wa.me/2347062420910"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Healthy You Consult on WhatsApp"
            className="mt-7 inline-flex text-[#25D366] transition hover:scale-110"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              className="h-12 w-12"
              fill="currentColor"
            >
              <path d="M16 .5C7.45.5.5 7.45.5 16c0 2.73.72 5.4 2.08 7.76L.5 31.5l7.94-2.04A15.43 15.43 0 0 0 16 31.5c8.55 0 15.5-6.95 15.5-15.5S24.55.5 16 .5Zm0 28.36a12.8 12.8 0 0 1-6.53-1.8l-.47-.28-4.85 1.25 1.29-4.73-.3-.49A12.82 12.82 0 1 1 16 28.86Zm7.03-9.6c-.38-.19-2.22-1.1-2.56-1.22-.34-.13-.59-.19-.84.19-.25.38-.97 1.22-1.19 1.47-.22.25-.44.28-.81.09-.38-.19-1.59-.59-3.03-1.88-1.12-1-1.88-2.23-2.1-2.61-.22-.38-.02-.58.17-.77.17-.17.38-.44.56-.66.19-.22.25-.38.38-.63.12-.25.06-.47-.03-.66-.1-.19-.84-2.03-1.16-2.78-.31-.72-.62-.63-.84-.64h-.72c-.25 0-.66.09-1 .47-.34.38-1.31 1.28-1.31 3.12s1.34 3.62 1.53 3.87c.19.25 2.64 4.03 6.39 5.65.89.38 1.59.61 2.13.78.9.29 1.72.25 2.37.15.72-.11 2.22-.91 2.53-1.78.31-.87.31-1.62.22-1.78-.09-.16-.34-.25-.72-.44Z" />
            </svg>
          </a>

        </div>
      </section>

    </main>
  );
}
