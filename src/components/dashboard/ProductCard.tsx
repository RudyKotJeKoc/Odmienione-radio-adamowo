import { Button } from '@/components/ui/button';

export function ProductCard({ name, price }: { name: string; price: string }) {
  return (
    <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-950/60">
      <h3 className="font-medium">{name}</h3>
      <p className="text-sm text-neutral-400 mt-1">{price}</p>
      <div className="mt-3">
        <Button variant="outline" className="border-neutral-700 hover:bg-neutral-800">
          Dodaj do koszyka
        </Button>
      </div>
    </div>
  );
}
