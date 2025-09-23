import { Button } from '@/components/ui/button';

export function ReactionButton({ label, count, onClick }: { label: string; count: number; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="hover:bg-neutral-900 gap-2" onClick={onClick}>
      <span>{label}</span>
      <span className="text-xs text-neutral-400">{count}</span>
    </Button>
  );
}
