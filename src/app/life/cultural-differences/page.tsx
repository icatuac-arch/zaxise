import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cultural Differences — India vs America",
  description: "Key cultural differences between India and America that every Indian newcomer should know.",
  alternates: { canonical: "/life/cultural-differences" },
};

const DIFFERENCES = [
  {
    topic: "Personal space",
    india: "Close physical proximity is normal in conversations and queues.",
    us: "Americans prefer more personal space (about an arm's length). Standing too close can feel uncomfortable.",
    tip: "Observe the distance others maintain and match it.",
  },
  {
    topic: "Time and punctuality",
    india: "Flexible timing is common. 'IST' (Indian Standard Time) is a cultural joke.",
    us: "Being on time is very important — for work, appointments, and social events. 5 minutes early is ideal.",
    tip: "Set calendar reminders. Being late is considered disrespectful.",
  },
  {
    topic: "Small talk",
    india: "Direct questions about salary, marriage, and age are common conversation starters.",
    us: "These topics are considered very private. Safe topics: weather, sports, food, weekend plans.",
    tip: "Never ask about salary, age, or 'when are you getting married?'",
  },
  {
    topic: "Noise levels",
    india: "Speaking loudly on phones, honking, and noise are part of daily life.",
    us: "Quiet is valued — especially in apartments, libraries, and public transport. Phone calls should be in a normal voice.",
    tip: "Be mindful of volume in shared spaces. Apartment walls can be thin.",
  },
  {
    topic: "Queue culture",
    india: "Lines can be loose and cutting is common.",
    us: "Lines (queues) are strictly observed. Cutting in line is very rude.",
    tip: "Always wait your turn. 'Sorry, there's a line' is what you'll hear if you accidentally skip.",
  },
  {
    topic: "Shoes in homes",
    india: "Shoes off inside is the universal norm.",
    us: "Varies by household. Some Americans wear shoes inside. When visiting, ask or look for a shoe pile.",
    tip: "It's always polite to offer to remove shoes when visiting someone's home.",
  },
  {
    topic: "Eye contact",
    india: "Avoiding eye contact with elders/authority is a sign of respect.",
    us: "Making eye contact is important — it signals confidence and engagement. Avoiding it can seem evasive.",
    tip: "Practice comfortable eye contact during conversations, especially job interviews.",
  },
  {
    topic: "Thank you and please",
    india: "Less frequent among family and close friends — it can feel too formal.",
    us: "'Please', 'thank you', 'excuse me', and 'sorry' are used constantly, even with family.",
    tip: "Use these words liberally. It's not being overly formal — it's basic politeness here.",
  },
  {
    topic: "Driving etiquette",
    india: "Honking is normal communication. Lane discipline is flexible.",
    us: "Honking is only for emergencies or danger. Stay in your lane. Use turn signals always.",
    tip: "Road rage is real here. Stay calm, stay in your lane, follow the rules.",
  },
  {
    topic: "Food sharing",
    india: "Sharing food from your plate and eating from common dishes is normal.",
    us: "Each person orders and eats their own food. Sharing requires asking first.",
    tip: "'Would you like to try some?' is polite. Don't reach into someone's plate.",
  },
  {
    topic: "Work-life boundaries",
    india: "Boss calling after hours is common. Work relationships are hierarchical.",
    us: "Work-life balance is valued. Calling after hours is unusual. First-name basis with managers is common.",
    tip: "Don't email your boss at midnight. Use first names unless told otherwise.",
  },
  {
    topic: "Recycling and waste",
    india: "Waste separation is less common in many areas.",
    us: "Recycling is mandatory in many cities. Separate trash, recycling, and compost.",
    tip: "Learn your city's recycling rules. Fines apply in some areas.",
  },
];

export default function CulturalDifferencesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/life" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Life in America
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Cultural differences
      </h1>
      <p className="mt-2 max-w-xl text-[16px]" style={{ color: "var(--muted)" }}>
        Key differences between India and America that every newcomer should understand. No judgment — just practical awareness.
      </p>

      <div className="mt-8 space-y-4">
        {DIFFERENCES.map((d) => (
          <section key={d.topic} className="rounded-[18px] border p-5"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
            <h2 className="text-[17px] font-[650] mb-3">{d.topic}</h2>
            <div className="grid gap-3 sm:grid-cols-2 mb-3">
              <div className="rounded-lg p-3" style={{ background: "var(--tint)" }}>
                <span className="text-[11px] font-[700] uppercase tracking-wider" style={{ color: "var(--primary)" }}>In India</span>
                <p className="mt-1 text-[13px]">{d.india}</p>
              </div>
              <div className="rounded-lg border p-3" style={{ borderColor: "var(--line)" }}>
                <span className="text-[11px] font-[700] uppercase tracking-wider" style={{ color: "var(--muted)" }}>In America</span>
                <p className="mt-1 text-[13px]">{d.us}</p>
              </div>
            </div>
            <p className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
              💡 {d.tip}
            </p>
          </section>
        ))}
      </div>

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        These are generalizations based on common experiences. America is diverse — norms vary by region, community, and individual.
        The goal is awareness, not conformity.
      </p>
    </div>
  );
}
