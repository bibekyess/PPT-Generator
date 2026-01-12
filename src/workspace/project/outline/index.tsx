import SliderStyle from "@/components/custom/SliderStyle";
import { firebaseDb } from "@/configs/firebaseConfig";
import type { ProjectDetail } from "@/interface/types";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"

function Outline() {
    const { projectId } = useParams();
    const [ projectDetail, setProjectDetail ] = useState<ProjectDetail>();

    useEffect(() => {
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
            }
        }        
        if (projectId) getProjectDetail();
    }, [projectId])



    return (
        <div className="flex justify-center mt-20">
            <div className="max-w-3xl w-full">
                <h2 className="font-bold text-2xl">Settings and Slider Outline</h2>
                <SliderStyle />
            </div>
        </div>
    )
}
export default Outline