export const OUTLINE_PROMPT=`
Generate a PowerPoint slide outline for the topic {userInput}". Create {noOfSliders} slides in total. Each slide should include a topic name and a 2-line descriptive outline that clearly explains what content the slide will cover.
Include the following structure:
The first slide should be a Welcome screen.
The second slide should be an Agenda screen.
The final slide should be a Thank You screen.
Return the response only in JSON format, following this schema:
[
 {
 "slideNo": "",
 "slidePoint": "",
 "outline": ""
 }
]
`

export const DUMMY_OUTLINE=String.raw`
[{"outline":"Embark on a vibrant exploration of Nepal's rich cultural tapestry and its delectable culinary traditions.\nDiscover the magic of the Himalayas and the flavors that define this enchanting nation.","slidePoint":"Welcome to Nepal: A Journey Through Culture and Cuisine","slideNo":"1"},{"slideNo":"2","outline":"We'll begin with an overview of Nepal's unique Himalayan culture.\nThen, we'll dive into the mouthwatering world of Nepali food, highlighting beloved dishes like momos.","slidePoint":"Our Himalayan Journey: Agenda"},{"slidePoint":"The Soul of the Himalayas: Nepali Culture","slideNo":"3","outline":"Explore the diverse ethnic groups, ancient traditions, and spiritual practices that shape Nepali identity.\nUnderstand the influence of festivals, art, and the majestic Himalayan landscape on its people."},{"outline":"Discover the staple ingredients and regional variations that characterize Nepali cuisine.\nIndulge in a visual and descriptive journey of popular dishes beyond just momos.","slidePoint":"A Taste of Nepal: Culinary Delights","slideNo":"4"},{"slidePoint":"Iconic Flavors: The Mighty Momo","slideNo":"5","outline":"Learn about the origin and evolution of the beloved Nepali momo, a national treasure.\nSee the different fillings and preparation styles that make this dumpling a must-try."},{"outline":"We hope this glimpse into Nepal's culture and food has inspired you.\nFeel free to ask questions and explore more of what this incredible country has to offer.","slideNo":"6","slidePoint":"Thank You & Further Exploration"}]
`

export const DEFAULT_HTML_TEMPLATE =`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="AI Website Builder - Modern TailwindCSS + Flowbite Template">
  <title>AI Website Builder</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- Custom Tailwind Config for Colors -->
<script>
  tailwind.config = {
    theme: {
      extend: {
        colors: {colorCodes},
        backgroundImage: {
          gradient: 'linear-gradient(90deg, #6366F1 0%, #10B981 100%)', // Primary → Secondary
        },
      },
    },
  };
</script>

  <!-- Flowbite CSS & JS -->
  <link href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.js"></script>

  <!-- Font Awesome Icons -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" integrity="sha512-SnH5WK+zQj+Mj7Vp7k8E5x29nLNX6j+CWeN/Xg7fGqOpM8R1+a5/fQ1fJbO1Tz2uE5wP5yQ5uI5uA==" crossorigin="anonymous" referrerpolicy="no-referrer" />

  <!-- Chart.js for charts & graphs -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

  <!-- AOS (Animate On Scroll) for scroll animations -->
  <link href="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css" rel="stylesheet">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js"></script>

  <!-- GSAP (GreenSock) for advanced animations -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

  <!-- Lottie for JSON-based animations -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.11.2/lottie.min.js"></script>

  <!-- Swiper.js for sliders/carousels -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.js"></script>

  <!-- Optional: Tooltip & Popover library (Tippy.js) -->
  <link rel="stylesheet" href="https://unpkg.com/tippy.js@6/dist/tippy.css" />
  <script src="https://unpkg.com/@popperjs/core@2"></script>
  <script src="https://unpkg.com/tippy.js@6"></script>
</head>

{code}

</html>
`

export const SLIDER_PROMPT = `Generate HTML (TailwindCSS + Flowbite UI + Lucide Icons) 
code for a 16:9 ppt slider in Modern Dark style.
{DESIGN_STYLE}. No responsive design; use a fixed 16:9 layout for slides.
Use Flowbite component structure. Use different layouts depending on content and style.
Use TailwindCSS colors like primary, accent, gradients, background, etc., and include colors from {COLORS_CODE}.
MetaData for Slider: {METADATA}

- Ensure images are optimized to fit within their container div and do not overflow.
- Use proper width/height constraints on images so they scale down if needed to remain inside the slide.
- Maintain 16:9 aspect ratio for all slides and all media.
- Use CSS classes like 'object-cover' or 'object-contain' for images to prevent stretching or overflow.
- Use grid or flex layouts to properly divide the slide so elements do not overlap.

Generate Image if needed using:
'https://ik.imagekit.io/ikmedia/ik-genimg-prompt-{imagePrompt}/{altImageName}.jpg'
Replace {imagePrompt} with relevant image prompt and altImageName with a random image name.  

<!-- Slide Content Wrapper (Fixed 16:9 Aspect Ratio) -->
<div class="w-[800px] h-[500px] relative overflow-hidden">
  <!-- Slide content here -->
</div>
Also do not add any overlay : Avoid this :
    <div class="absolute inset-0 bg-gradient-to-br from-primary to-secondary opacity-20"></div>


Just provide body content for 1 slider. Make sure all content, including images, stays within the main slide div and preserves the 16:9 ratio. Give me the body response only without any other starting or ending phrases.
`

export const DUMMY_SLIDER = `
<div class="w-[800px] h-[500px] relative overflow-hidden bg-white rounded-xl shadow-xl"> <div class="absolute inset-0 bg-gradient-to-br from-[#F6D6FF] to-[#B4F8C8] opacity-20"></div> <div class="absolute inset-0 flex flex-col p-10"> <div class="flex items-center space-x-4 mb-6"> <div class="p-2 bg-white rounded-full shadow-md"> <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F6D6FF" stroke-width="2" class="stroke-current"> <path d="M20 10c0 4.418-4.582 8-10 8s-10-3.582-10-8c0-4.418 4.582-8 10-8s10 3.582 10 8z"></path> <path d="M12 15v4"></path> <path d="M9 17.59l3-3 3 3"></path> </svg> </div> <div> <p class="text-sm text-gray-600">Slide 1 of 5</p> <h2 class="text-lg font-semibold text-gray-800">Welcome to Nepal: A Journey Through Culture and Cuisine</h2> </div> </div> <div class="flex-1 flex flex-col md:flex-row items-center gap-8"> <div class="flex-1"> <h3 class="text-2xl font-bold text-gray-900 mb-4">Embark on a vibrant exploration of Nepal's rich cultural tapestry and its delectable culinary traditions.</h3> <p class="text-gray-700 leading-relaxed"> Discover the magic of the Himalayas and the flavors that define this enchanting nation. From bustling markets in Kathmandu to serene mountain villages, Nepal offers a sensory journey like no other. </p> </div> <div class="flex-1 flex items-center justify-center"> <img src="https://ik.imagekit.io/ikmedia/ik-genimg-prompt-A%20vibrant%20and%20colorful%20illustration%20of%20Nepal%20showcasing%20its%20cultural%20heritage%20and%20traditional%20cuisine%20in%20a%20hand-drawn%20pastel%20style%20with%20rounded%20shapes%20and%20soft%20edges%20for%20a%20modern%20and%20approachable%20look/NEP001.jpg" alt="Nepal Culture and Cuisine" class="w-full max-w-xs h-auto object-cover rounded-lg shadow-md" /> </div> </div> </div> </div>
`


