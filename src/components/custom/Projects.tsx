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
import type { ProjectDetail } from "@/interface/types"
import { useEffect, useState } from "react"
import { collection, getDocs, query, Timestamp, where } from "firebase/firestore"
import { firebaseDb } from "@/configs/firebaseConfig"
import { useUserDetail } from "@/contexts/user-detail-context"
import PPTXIcon from "@/assets/pptx.png"
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useNavigate } from "react-router-dom"
dayjs.extend(relativeTime);

function Projects() {

    const [ projects, setProjects ] = useState<ProjectDetail[]>([]);
    const { userDetail } = useUserDetail();
    const navigate = useNavigate();

    useEffect(() => {
        const getProjects = async () => {
            const q = query(
                    collection(firebaseDb, "projects"), 
                    where("createdBy", "==", userDetail?.email || '')
                );
    
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((doc) => {
                // doc.data() is never undefined for query doc snapshots
                console.log(doc.id, " => ", doc.data());
                setProjects((prev) => [...prev, doc.data() as ProjectDetail]);
            });
        }
        console.log(`Projects length: ${projects.length}`)

        // TODO: Fix the issue of getProjects being called multiple times...
        if (projects.length === 0) getProjects();
    }, [userDetail]);

    const formatDate = (timestamp: Date | Timestamp) => {
        return dayjs(timestamp as Date).fromNow();
    }


    return (
        <div className="mx-32 mt-20">
            <div className="flex flex-row items-center justify-between">
                <h2 className="text-2xl font-bold">My Projects</h2>
                <Button>+ Create New Project</Button>
            </div>
            { projects.length ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {projects.map((project, index) => (
                            <div className="p-4 border rounded-2xl shadow mt-4 space-y-1 cursor-pointer" 
                                key={index}
                                onClick={() => { navigate(`/workspace/project/${project.projectId}/editor`)}}    
                            >
                                <img src={PPTXIcon} width={50} height={50} />
                                <h2 className="font-bold text-lg truncate">{project?.userInputPrompt || ''}</h2>
                                <h2 className="text-red-600">Total {project?.sliders?.length || 0} slides</h2>
                                <p className="text-gray-500">{formatDate(project?.createdAt)}</p>
                            </div>
                        ))}
                    </div> 
                ) : (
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
                )
            }
                
        </div>
    )
    }
export default Projects