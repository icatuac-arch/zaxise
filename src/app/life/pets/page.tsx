import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pet Ownership Guide | Life in America",
  description: "Everything Indian families need to know about owning a pet in America — costs, adoption, apartment rules, and cultural differences.",
  alternates: { canonical: "/life/pets" },
};

const MONTHLY_COSTS = [
  { item: "Food", range: "$30 – $80", note: "Varies by pet size and brand. Costco has affordable bulk options." },
  { item: "Vet (averaged)", range: "$50 – $100", note: "Annual checkups, vaccines, and unexpected visits averaged monthly." },
  { item: "Pet insurance", range: "$30 – $60", note: "Covers emergencies and surgeries. Highly recommended for dogs." },
  { item: "Grooming", range: "$0 – $80", note: "Some breeds need professional grooming every 6-8 weeks." },
  { item: "Supplies", range: "$10 – $30", note: "Treats, toys, litter (cats), waste bags, flea/tick prevention." },
  { item: "Dog walking / daycare", range: "$0 – $400", note: "If both partners work full-time. Dog walkers charge $15-25 per walk." },
];

const POPULAR_BREEDS = [
  { breed: "Golden Retriever", why: "Gentle, great with kids, easy to train. Very popular family dog." },
  { breed: "Labrador Retriever", why: "Friendly, loyal, active. America's most popular breed for decades." },
  { breed: "Indian Pariah (adopted)", why: "Some families adopt Indian street dogs through rescue organizations." },
  { breed: "German Shepherd", why: "Protective, intelligent. Good for families wanting a guard dog feel." },
  { breed: "Poodle / Doodle mixes", why: "Hypoallergenic, minimal shedding. Popular in apartments." },
  { breed: "Beagle", why: "Small to medium, friendly, great with children. Moderate exercise needs." },
  { breed: "Cats (various)", why: "Lower maintenance than dogs. No walks needed. Good for busy families." },
];

const ADOPTION_RESOURCES = [
  { name: "Petfinder.com", desc: "Search adoptable pets from thousands of shelters by zip code, breed, age, and size." },
  { name: "ASPCA", desc: "The American Society for the Prevention of Cruelty to Animals runs shelters and adoption programs nationwide." },
  { name: "Local county shelters", desc: "Often the most affordable option ($50-150 adoption fee). Pets come spayed/neutered and vaccinated." },
  { name: "Breed-specific rescues", desc: "If you want a specific breed, search for dedicated rescue organizations (e.g., Golden Retriever Rescue)." },
  { name: "PetSmart / Petco adoption events", desc: "Partner with local shelters to host weekend adoption events in-store." },
];

export default function PetsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Pet Ownership Guide
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Everything Indian families need to know about owning a pet in America.
      </p>

      <div className="mt-6 rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <h3 className="text-[15px] font-[650] mb-1">Cultural note</h3>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Pet culture in America is very different from India. Pets are treated as family members — they sleep indoors,
          have their own beds, go to the vet regularly, and are welcome at many restaurants, offices, and stores.
          Dog-friendly patios, pet-friendly hotels, and dog parks are everywhere. It is normal and expected to care
          deeply for your pet's wellbeing.
        </p>
      </div>

      <h2 className="mt-8 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Adopting vs Buying</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h3 className="text-[15px] font-[650] mb-2" style={{ color: "var(--ink)" }}>Adopting (recommended)</h3>
          <ul className="space-y-2 text-[14px]" style={{ color: "var(--muted)" }}>
            <li>$50 – $300 adoption fee</li>
            <li>Pet comes spayed/neutered and vaccinated</li>
            <li>Saves a life — millions of animals need homes</li>
            <li>Mixed breeds tend to be healthier</li>
            <li>Shelters can match you with the right temperament</li>
          </ul>
        </div>
        <div className="rounded-[14px] border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h3 className="text-[15px] font-[650] mb-2" style={{ color: "var(--ink)" }}>Buying from a breeder</h3>
          <ul className="space-y-2 text-[14px]" style={{ color: "var(--muted)" }}>
            <li>$500 – $3,000+ depending on breed</li>
            <li>Choose a reputable breeder (AKC registered)</li>
            <li>Avoid pet stores — often source from puppy mills</li>
            <li>Predictable size, temperament, and appearance</li>
            <li>May need separate spay/neuter surgery ($200-500)</li>
          </ul>
        </div>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Monthly Cost Breakdown</h2>
      <div className="rounded-[18px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
        {MONTHLY_COSTS.map((c, i) => (
          <div key={c.item} className="px-5 py-3.5" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[14px] font-[650]">{c.item}</span>
              <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
                style={{ background: "var(--tint)", color: "var(--primary)" }}>{c.range}</span>
            </div>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{c.note}</p>
          </div>
        ))}
        <div className="px-5 py-3.5" style={{ borderTop: "1px solid var(--line)", background: "var(--tint)" }}>
          <div className="flex items-start justify-between gap-3">
            <span className="text-[14px] font-[650]">Total estimated</span>
            <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-[700]"
              style={{ background: "var(--primary)", color: "white" }}>$120 – $750/mo</span>
          </div>
          <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>Varies widely based on pet type, size, and your choices.</p>
        </div>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Apartment Pet Policies</h2>
      <div className="rounded-[18px] border p-5" style={{ borderColor: "var(--line)" }}>
        <ul className="space-y-3">
          <li className="text-[14px]">
            <span className="font-[650]">Pet deposit</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Most apartments charge a refundable pet deposit ($200-500) and/or monthly pet rent ($25-75).</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Breed restrictions</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Many apartments ban certain breeds (Pit Bulls, Rottweilers, etc.). Check before signing a lease.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Weight limits</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Some apartments limit pets to 25-50 lbs. Ask about this upfront.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Number of pets</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Most allow 1-2 pets maximum. Additional pets may require landlord approval.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">ESA exception</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Emotional Support Animals are exempt from pet deposits and breed restrictions under the Fair Housing Act with proper documentation.</span>
          </li>
        </ul>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Licensing and Microchipping</h2>
      <div className="rounded-[18px] p-5" style={{ background: "var(--tint)" }}>
        <ul className="space-y-3">
          <li className="text-[14px]">
            <span className="font-[650]">Dog license</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Required in most cities and counties. Costs $10-30/year. Register at your county animal services office.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Microchip</span>{" "}
            <span style={{ color: "var(--muted)" }}>— A tiny chip implanted under the skin ($25-50). If your pet gets lost, any vet or shelter can scan it to find your contact info. Highly recommended.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">Rabies vaccination</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Required by law in all states. Your vet will provide a certificate. Usually needed for licensing.</span>
          </li>
          <li className="text-[14px]">
            <span className="font-[650]">ID tags</span>{" "}
            <span style={{ color: "var(--muted)" }}>— Put a collar tag with your phone number on your pet. PetSmart and Petco have tag engraving machines ($5-10).</span>
          </li>
        </ul>
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Popular Breeds with Indian Families</h2>
      <div className="space-y-3">
        {POPULAR_BREEDS.map((b) => (
          <div key={b.breed} className="rounded-[14px] border px-5 py-3.5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <span className="text-[14px] font-[650]">{b.breed}</span>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{b.why}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[22px] font-[650] mb-4" style={{ letterSpacing: "-0.8px" }}>Adoption Resources</h2>
      <div className="rounded-[18px] border overflow-hidden" style={{ borderColor: "var(--line)" }}>
        {ADOPTION_RESOURCES.map((r, i) => (
          <div key={r.name} className="px-5 py-3.5" style={{ borderTop: i > 0 ? "1px solid var(--line)" : undefined }}>
            <span className="text-[14px] font-[650]">{r.name}</span>
            <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{r.desc}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        Costs are approximate US averages as of 2026. Actual costs vary significantly by location, pet size, and breed.
        Always research your city and county's specific pet regulations.
      </p>
    </div>
  );
}
