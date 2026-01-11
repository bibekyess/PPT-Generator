import { ArrowUp, FolderIcon } from "lucide-react"
import { Button } from "../ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

function Projects() {
  return (
    <div className="mx-32 mt-20">
        <div className="flex flex-row items-center justify-between">
            <h2 className="text-2xl font-bold">My Projects</h2>
            <Button>+ Create New Project</Button>
        </div>

        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                <FolderIcon />
                </EmptyMedia>
                <EmptyTitle>No Projects Yet</EmptyTitle>
                <EmptyDescription>
                You haven&apos;t created any projects yet. Get started by creating
                your first project.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <div className="flex gap-2">
                <Button>Create Project</Button>
                {/* <Button variant="outline">Import Project</Button> */}
                </div>
            </EmptyContent>
            <Button
                variant="link"
                asChild
                className="text-muted-foreground"
                size="sm"
            >
                <a href="#">
                    Learn More <ArrowUp />
                </a>
            </Button>
            </Empty>
            
    </div>
  )
}
export default Projects