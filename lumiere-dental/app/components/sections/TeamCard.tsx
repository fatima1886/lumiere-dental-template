import type { TeamMember } from "@/data/team";
import { SafeImage } from "../ui/SafeImage";

export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="relative aspect-[4/5] bg-brand-50">
        <SafeImage
          src={member.image}
          alt={`Portrait of ${member.name} (sample)`}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold">{member.name}</h3>
        <p className="text-sm font-medium text-brand-700">{member.role}</p>
        <p className="mt-3 text-sm text-muted">{member.bio}</p>
      </div>
    </li>
  );
}