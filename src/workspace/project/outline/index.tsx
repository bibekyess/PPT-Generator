import CreateLimitDialog from "@/components/custom/CreateLimitDialog";
import OutlineSection from "@/components/custom/OutlineSection";
import SliderStyle from "@/components/custom/SliderStyle";
import { Button } from "@/components/ui/button";
import { firebaseDb } from "@/configs/firebaseConfig";
import { DUMMY_OUTLINE, OUTLINE_PROMPT } from "@/configs/prompts";
import { useUserDetail } from "@/contexts/user-detail-context";
import { type DesignStyle, type Outline, type ProjectDetail, type UserDetail } from "@/interface/types";
import { useAuth } from "@clerk/clerk-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ArrowRight, Loader2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom"



function Outline() {
    const { projectId } = useParams();
    const [ projectDetail, setProjectDetail ] = useState<ProjectDetail>();
    const { userDetail, setUserDetail } = useUserDetail();
    const [ loading, setLoading ] = useState<boolean>(false);
    const [ dbLoading, setDbLoading ] = useState<boolean>(false);
    const [ outline, setOutline ] = useState<Outline[]>();
    const [ selectedStyle, setSelectedStyle ] = useState<DesignStyle | null>(null);
    const [ openAlert, setOpenAlert ] = useState<boolean>(false);
    const navigate = useNavigate();

    const { has } = useAuth();
    const hasUnlimitedAccess = has && has({ plan: 'unlimited' });
    console.log(hasUnlimitedAccess);


    useEffect(() => {
        const generateSliderOutline = async(projectData: ProjectDetail) => {
            setLoading(true);
            // Provide a prompt that contains text
            const prompt = OUTLINE_PROMPT
                            .replace('{userInput}', projectData?.userInputPrompt ?? '')
                            .replace('{noOfSliders}', projectData?.noOfSlider ?? '')

            // Use custom LLM endpoint if configured, otherwise fallback to Firebase AI
            const customEndpoint = import.meta.env.VITE_CUSTOM_LLM_ENDPOINT;
            const apiKey = import.meta.env.VITE_LLM_API_KEY;

            let text: string;

            if (customEndpoint && apiKey) {
                // Use custom OpenAI-compatible LLM endpoint
                const response = await fetch(`${customEndpoint}/chat/completions`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-3.5-turbo',
                        messages: [
                            { role: 'system', content: 'You are a helpful assistant that generates presentation outlines in JSON format.' },
                            { role: 'user', content: prompt }
                        ],
                        temperature: 0.7
                    })
                });

                if (!response.ok) {
                    throw new Error(`LLM API error: ${response.status} ${response.statusText}`);
                }

                const data = await response.json();
                text = data.choices[0]?.message?.content || '';
            } else {
                // Fallback to Firebase AI (Gemini)
                // Import geminiModel dynamically to avoid errors if not configured
                const { geminiModel } = await import('@/configs/firebaseConfig');
                const result = await geminiModel.generateContent(prompt);
                const response = result.response;
                text = response.text();
            }

            console.log(text);
            const rawJSON = text.replace('```json', '').replace('```', '');
            const jsonData = JSON.parse(rawJSON);
            setOutline(jsonData)
            setLoading(false);
        }

        const getProjectDetail = async() => {
            const docRef = doc(firebaseDb, "projects", projectId ?? '');
            const docSnap = await getDoc(docRef);
            const data = docSnap.data() as ProjectDetail;

            if (!data) {
                console.log('Project Detail not found');
                return;
            } else {
                console.log(`Project Details: ${JSON.stringify(data)}`)
                setProjectDetail(data);
                const viteDummyMode = import.meta.env.VITE_DUMMY_MODE;
                console.log(`VITE_DUMMY_MODE: ${viteDummyMode}`);
                if (viteDummyMode === 'true') {
                    setOutline(JSON.parse(DUMMY_OUTLINE))
                } else {
                    console.log(`Existing data outline: ${data?.outline}`)
                    if (!data?.outline) {
                        console.log('Generating slider outline');
                        await generateSliderOutline(data);
                    } else {
                        setOutline(data?.outline);
                    }
                }

            }
        }        
        if (projectId) getProjectDetail();

    }, [projectId])


    const onOutlineUpdate = (index: string, outlineValue: Outline) => {
        setOutline((prev) => {
            return prev?.map((item) => item.slideNo === index ? {...item, ...outlineValue} : item)
        })    
    }

    const onGenerateSlider = async() => {

        if (userDetail?.credits <= 0 && !hasUnlimitedAccess) {
            // Alert Dialog
            setOpenAlert(true);
            return;

        }
        setDbLoading(true);
        const refDoc = doc(firebaseDb, "projects", projectId ?? '');
        // console.log(`Saving to db: designStyle: ${JSON.stringify(selectedStyle)} and outline: ${JSON.stringify(outline)}`)
        // Upsert in db (If doc doesn't exist, create one elsewise just add the missing field)
        await setDoc(refDoc, {
            designStyle: selectedStyle,
            outline: outline
        }, {
            merge: true
        })

        if (!hasUnlimitedAccess) { 
            await setDoc(doc(firebaseDb, "users", userDetail?.email ?? ''), 
            {
                credits: userDetail?.credits - 1
            }, {
                merge: true
            });

            setUserDetail((prev: any) => ({
                 ...prev,
                 credits: userDetail?.credits -1
             }))
        }


        setDbLoading(false);

        // Navigate to the slider-Editor page.
        navigate(`/workspace/project/${projectId}/editor`);

    }

    return (
        <div className="flex justify-center mt-20">
            <div className="max-w-3xl w-full">
                <h2 className="font-bold text-2xl">Settings and Slider Outline</h2>
                <SliderStyle selectedStyle={selectedStyle} setSelectedStyle={setSelectedStyle} />
                <OutlineSection loading={loading} outline={outline || []} onOutlineUpdate={onOutlineUpdate}/>
                
                {/* left-1/2 moves to the middle of the screen and -translate-x-1/2 is needed to move to the left by 50% of its own width */}
                <div className="fixed bottom-6 transform left-1/2 -translate-x-1/2">
                    <Button onClick={onGenerateSlider} disabled={dbLoading || loading}>
                        {dbLoading && <Loader2Icon className="animate-spin"/>}
                        Generate Slides <ArrowRight />
                    </Button>
                </div>

                <CreateLimitDialog openAlert={openAlert} setOpenAlert={setOpenAlert} />
                
            </div>
        </div>
    )
}
export default Outline