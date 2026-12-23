import { Building2, Cpu, Landmark, Network } from "lucide-react";

const reasons = [
  {
    title: "India's First Greenfield Smart City",
    Icon: Building2,
  },
  {
    title: "Tata Semiconductor Project",
    Icon: Cpu,
  },
  {
    title: "Airport, Expressway, Rail and DFC Connectivity",
    Icon: Network,
  },
  {
    title: "Government Planned Development",
    Icon: Landmark,
  },
];

export default function WhyInvest() {
  return (
    <section
      aria-labelledby="why-invest-heading"
      className="bg-[#EEF2F9] site-gutter pb-8 sm:pb-12 lg:pb-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center sm:mb-10">
          <h2
            id="why-invest-heading"
            className="mb-3 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-tight text-[#051A3A]"
          >
            Why Invest in Dholera?
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto hidden h-1 w-14 rounded-full bg-[#F6C343] sm:block"
          />
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {reasons.map(({ title, Icon }) => (
            <li
              key={title}
              className="flex h-full min-h-[76px] items-center gap-3 rounded-[14px] border border-[#E8ECF2] bg-white p-3 text-left shadow-[0_8px_28px_rgba(5,26,58,0.05)] sm:min-h-0 sm:flex-col sm:gap-5 sm:rounded-2xl sm:border-[#051A3A]/10 sm:p-7 sm:text-center sm:shadow-none"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8ECF2] bg-[#EEF2F9] text-[#051A3A] sm:h-14 sm:w-14 sm:border-transparent sm:bg-[#F6C343]/20">
                <Icon
                  className="h-5 w-5 sm:h-7 sm:w-7"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold leading-6 tracking-[-0.015em] text-[#051A3A] sm:text-lg sm:font-bold sm:leading-relaxed sm:tracking-normal">
                  {title}
                </h3>
                <span
                  aria-hidden="true"
                  className="mt-2 block h-[2px] w-6 rounded-full bg-[#F6C343] sm:hidden"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
