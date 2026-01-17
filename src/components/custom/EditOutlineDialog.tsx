import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "../ui/input"
import { Button } from "../ui/button"

import type { Outline } from "@/interface/types"
import { useState } from "react"
import { Textarea } from "../ui/textarea"

type EditOutlineDialogProps = {
    children: React.ReactNode,
    outline: Outline,
    onOutlineUpdate: (index: string, outline: Outline) => void
}

function EditOutlineDialog({children, outline, onOutlineUpdate}: EditOutlineDialogProps) {
    const [ localOutline, setLocalOutline ] = useState<Outline>(outline);
    const [ openDialog, setOpenDialog ] = useState<boolean>(false);

    const handleOutlineChange = (field: string, value: string) => {
        // Updates the field with this value
        setLocalOutline({...localOutline, [field]: value}) 
    }

    const handleOutlineUpdate = () => {
        onOutlineUpdate(outline?.slideNo, localOutline)
        setOpenDialog(false);
    }

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <form>
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
        <DialogContent className="sm:max-w-106.25">
          <DialogHeader>
            <DialogTitle>Edit Slider Outline</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <label>Slider Title</label>
              <Input value={localOutline.slidePoint}
                onChange={(e) => handleOutlineChange('slidePoint', e.target.value)}
              />
            </div>
            <div className="grid gap-3">
              <label>Outline</label>
              <Textarea className="max-h-24" value={localOutline.outline} 
              onChange={(e) => handleOutlineChange('outline', e.target.value)}
              
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" onClick={handleOutlineUpdate}>Update</Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>

)
}
export default EditOutlineDialog