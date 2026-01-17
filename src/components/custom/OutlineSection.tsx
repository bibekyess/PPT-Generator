import type { Outline } from "@/interface/types"
import { Skeleton } from "../ui/skeleton"
import { Button } from "../ui/button"
import { Edit } from "lucide-react"
import EditOutlineDialog from "./EditOutlineDialog"

interface OutlineSectionProps {
  loading: boolean,
  outline: Outline[],
  onOutlineUpdate: (index: string, outline: Outline) => void
}

function OutlineSection({ loading, outline, onOutlineUpdate }: OutlineSectionProps) {


  return (
    <div className="mt-7">
      <h2 className="font-bold text-xl">Sliders Outline</h2>
      {loading &&
        <div className="my-4">
          {[1,2,3,4,5].map((item, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-2xl mb-4" />
          ))}
        </div>
      }

      <div className="mb-28">
        {outline.map((item, index) => (
            <div key={index} className="bg-white p-3 rounded-xl flex gap-6 items-center border mt-5 px-6">
            <div className="flex items-center gap-6">
              <h2 className="font-bold text-2xl p-4 bg-blue-100 rounded-xl">{item.slideNo}</h2>
              <div>
                <h2 className="font-bold">{item.slidePoint}</h2>
                <p>{item.outline}</p>
              </div>
            </div>
            <EditOutlineDialog outline={item} onOutlineUpdate={onOutlineUpdate}>
              <Button variant={"outline"} size={"icon-sm"}> <Edit /> </Button>
            </EditOutlineDialog>
          </div>
        ))}
      </div>
    </div>
  )
}
export default OutlineSection