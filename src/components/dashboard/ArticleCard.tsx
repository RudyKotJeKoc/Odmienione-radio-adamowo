import { Badge } from '@/components/ui/badge';

export function ArticleCard({
  title,
  summary,
  tags,
  link,
}: {
  title: string;
  summary: string;
  tags: string[];
  link: string;
}) {
  return (
    <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-950/60">
      <h3 className="font-medium">{title}</h3>
      <p className="text-sm text-neutral-300 mt-1">{summary}</p>
      <div className="mt-2 flex gap-2 flex-wrap">
        {tags.map((t) => (
          <Badge key={t} variant="secondary" className="bg-neutral-800 border border-neutral-700 text-neutral-200">
            {t}
          </Badge>
        ))}
      </div>
      <div className="mt-3">
        <a href={link} className="text-sm underline text-[#3DF1C9]">
          Czytaj więcej
        </a>
      </div>
    </div>
  );
}
