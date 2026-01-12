import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useUserDetail } from "@/contexts/user-detail-context"

import { ArrowUpIcon, PlusIcon } from "lucide-react"
import { Separator } from "../ui/separator";
import { useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { doc, setDoc } from "firebase/firestore";
import { firebaseDb } from "@/configs/firebaseConfig";
import { useNavigate } from "react-router-dom";


function PromptBox() {
    const { userDetail } = useUserDetail();
    const [ userInput, setUserInput ] = useState<string>();
    const [ noOfSlider, setNoOfSlider ] = useState<string>('4 to 6');
    const [ loading, setLoading ] = useState<boolean>(false);
    const navigate = useNavigate();

    const createAndSaveProject = async() => {
        setLoading(true)
        try {
            // Save the Project to DB
            const projectId = uuidv4();
            const payload = {
                projectId,
                userInputPrompt: userInput,
                noOfSlider,
                createdBy: userDetail?.email,
                createdAt: Date(),
            }
            console.log(`Payload to be saved to db: ${JSON.stringify(payload)}`);

            setDoc(doc(firebaseDb, 'projects', projectId), {...payload});

            // Navigate to the outline section after succesfully saving the project
            navigate(`/workspace/project/${projectId}/outline`);

        } catch (error) {
            console.log(error);
            // toast.error()
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full flex flex-col items-center justify-center mt-28">
            <div className="flex flex-col items-center justify-center space-y-4">
                <h2 className="font-bold text-4xl text-center">Describe your topic, we'll design the <span className="text-primary">PPT</span> slides!</h2>
                <p className="text-xl text-gray-500 text-center">Your design will be saved as a new project</p>
            </div>

            <InputGroup className="w-3xl m-4">
                <InputGroupTextarea className="min-h-16 max-h-64"
                    placeholder="Enter what kind of slider do you want to create?"
                    onChange={(e) => setUserInput(e.target.value)}    
                />
                <InputGroupAddon align="block-end">
                    {/* <InputGroupButton variant="outline" className="rounded-full" size="icon-xs">
                        <PlusIcon />
                    </InputGroupButton> */}
                    <Select onValueChange={(value) => setNoOfSlider(value)}>
                        <SelectTrigger className="w-45">
                            <SelectValue placeholder="Select No. of Sliders" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>No. of Sliders</SelectLabel>
                                <SelectItem value="4 to 6">4-6</SelectItem>
                                <SelectItem value="6 to 8">6-8</SelectItem>
                                <SelectItem value="8 to 10">8-10</SelectItem>
                                <SelectItem value="10 to 12">10-12</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>

                    <InputGroupText className="ml-auto">Credits Remaining: {userDetail?.credits ?? 0}</InputGroupText>
                    <Separator orientation="vertical" className="h-4!"/>
                    <InputGroupButton
                        variant="default"
                        className="rounded-full"
                        size="icon-xs"
                        disabled={!userInput}
                        onClick={createAndSaveProject}
                    >
                        <ArrowUpIcon />
                        {/* Screen readers will announce send if someone uses screen read mode */}
                        <span className="sr-only">Send</span>
                    </InputGroupButton>
                </InputGroupAddon>

            </InputGroup>


        </div>
    )
}
export default PromptBox