import type React from "react";
import { Button } from "../ui/button";
import { ArrowRight, Loader2Icon, Sparkles, X } from "lucide-react";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { useState } from "react";

type Props = {
  position: { x: number; y: number } | null;
  onClose: () => void;
  loading: boolean,
  handleAIChange: (value: string) => void;
};

export default function FloatingActionTool({ position, onClose, loading, handleAIChange }: Props): React.JSX.Element | null {

  const [ userAIPrompt, setUserAIPrompt ] = useState<string | null>(null);

  if (!position) return null;

  return (
    <div
      className="absolute z-50 bg-gray-500 text-white text-sm px-3 py-2 rounded-lg shadow-xl border flex items-center"
      style={{
        top: position.y + 8,
        left: position.x,
        transform: "translate(-50%)",
      }}
    >
      {/* <h2>Action Tools</h2> */}
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4" />
        <Input type="text" placeholder="Edit with AI"
          className="outline-none border-none bg-gray-600"
          onChange={(event) => setUserAIPrompt(event.target.value)}
          disabled={loading}
          defaultValue={userAIPrompt as string}
        />
        { userAIPrompt && (
          <Button variant={'ghost'} size={'icon-sm'}
            onClick={() => {
              handleAIChange(userAIPrompt)
              setUserAIPrompt('')
            }}
          >
            <ArrowRight className="h-4 w-4"/>
          </Button>
        )}
        {loading && <Loader2Icon className="animate-spin"/>}
      </div>
      {/* <Separator orientation="vertical"/> */}
      <div>
        <Button variant={'ghost'} size={'icon-sm'}
          onClick={onClose}
        ><X/></Button>
      </div>
    </div>
  );
}