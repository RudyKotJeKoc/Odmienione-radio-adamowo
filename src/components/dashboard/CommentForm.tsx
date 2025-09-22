import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export function CommentForm({ onSubmit }: { onSubmit: (name: string, message: string) => void }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  return (
    <div className="grid md:grid-cols-[200px,1fr,auto] gap-3">
      <div className="space-y-2">
        <Label htmlFor="cf-name">Imię/Nick</Label>
        <Input
          id="cf-name"
          placeholder="Twoje imię"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-neutral-900 border-neutral-800"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cf-msg">Wiadomość</Label>
        <Textarea
          id="cf-msg"
          placeholder="Zostaw komentarz..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="bg-neutral-900 border-neutral-800 min-h-[46px]"
        />
      </div>
      <div className="flex items-end">
        <Button
          className="text-black font-semibold bg-[#3DF1C9]"
          onClick={() => {
            onSubmit(name, message);
            setMessage('');
          }}
        >
          Wyślij
        </Button>
      </div>
    </div>
  );
}
