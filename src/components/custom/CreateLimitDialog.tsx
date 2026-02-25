import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import type { Dispatch, SetStateAction } from "react"
import { Link } from "react-router-dom"

type Props = {
    openAlert: boolean
    setOpenAlert: Dispatch<SetStateAction<boolean>>
}

export default function CreateLimitDialog( { openAlert, setOpenAlert }: Props) {
  return (
    <AlertDialog open={openAlert}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Oops!</AlertDialogTitle>
          <AlertDialogDescription>
            You don't have any credits left. Join Unlimited plan
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => {setOpenAlert(false)}}>Cancel</AlertDialogCancel>
          <Link to={'/workspace/pricing'}>
            <AlertDialogAction>Pricing</AlertDialogAction>
          </Link>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
