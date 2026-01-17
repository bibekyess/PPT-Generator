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
[
  {
    "slideNo": "1",
    "slidePoint": "Welcome to Our First Test",
    "outline": "A warm greeting and introduction to the purpose of this presentation.\nWe're excited to embark on this initial exploration together."
  },
  {
    "slideNo": "2",
    "slidePoint": "Agenda for Today",
    "outline": "An overview of the topics we'll be covering in this session.\nThis will help us stay on track and ensure a productive discussion."
  },
  {
    "slideNo": "3",
    "slidePoint": "Understanding the 'Test'",
    "outline": "Defining what this 'test' represents and its significance.\nWe'll clarify the scope and objectives of this initial phase."
  },
  {
    "slideNo": "4",
    "slidePoint": "Initial Observations & Findings",
    "outline": "Presenting the first set of data and observations gathered.\nThese are our preliminary insights from this early stage."
  },
  {
    "slideNo": "5",
    "slidePoint": "Key Metrics & Performance",
    "outline": "Highlighting the critical metrics we are tracking.\nWe'll review how these metrics are performing against our expectations."
  },
  {
    "slideNo": "6",
    "slidePoint": "Early Challenges & Roadblocks",
    "outline": "Discussing any immediate issues or hurdles encountered.\nIdentifying these helps us strategize for future improvements."
  },
  {
    "slideNo": "7",
    "slidePoint": "Successes & Positive Indicators",
    "outline": "Celebrating the initial successes and positive outcomes observed.\nWe'll acknowledge what's working well so far."
  },
  {
    "slideNo": "8",
    "slidePoint": "Learnings & Takeaways",
    "outline": "Summarizing the key lessons learned from this first test.\nThese insights will guide our next steps and future iterations."
  },
  {
    "slideNo": "9",
    "slidePoint": "Next Steps & Future Plans",
    "outline": "Outlining the immediate actions to be taken based on these findings.\nWe'll discuss the roadmap for moving forward."
  },
  {
    "slideNo": "10",
    "slidePoint": "Questions & Discussion",
    "outline": "An open forum for questions and sharing of thoughts.\nWe encourage your input and feedback."
  },
  {
    "slideNo": "11",
    "slidePoint": "Thank You",
    "outline": "Expressing gratitude for your participation and engagement.\nWe appreciate your valuable time and contributions."
  }
]
`