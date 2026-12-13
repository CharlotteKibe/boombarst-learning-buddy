import newBabyVideo from "@/assets/welcoming-new-baby-updated.mp4.asset.json";

export const CONVERSATIONS = {
  title: "Tough Conversations Made Easy",
  subtitle: "Helping you find the words for life's big conversations",
  description: "Discover helpful insights, ice-breakers and stories that make it easier to talk about the things that matter most.",
};

export const NEW_BABY = {
  title: "Welcoming a New Baby",
  category: "Family Transitions",
  description: "Helping your older child feel secure, included, and heard when a new sibling arrives.",
  nuggets: [
    { title: "Normalize mixed feelings", text: "Older children often feel excited and jealous or overwhelmed at the same time. Giving them permission to feel both can help them express those feelings rather than act them out." },
    { title: 'Protect “big kid” identity', text: "Avoid framing everything around what they must give up. Emphasize what only they can do because they are older." },
    { title: "Carve out 10-minute solo anchors", text: "Even 10 minutes of uninterrupted attention a day reassures a child that their place in the family hasn't shrunk." },
  ],
  starters: [
    "Having a new baby brings lots of changes, and it’s okay if you feel excited one minute and frustrated the next. Nothing can ever take your special spot in our family.",
    "Babies need a lot of help because they can't talk or walk yet—just like when you were tiny. What's one thing you're glad you're big enough to do now?",
  ],
  prompts: [
    "What do you think will be the funniest or trickiest part about having a baby around?",
    "What is one 'big kid' job or special ritual just for you and me that we should keep doing every week?",
  ],
};

export const NEW_BABY_VIDEO: { url: string | null } = { url: newBabyVideo.url };

export const PREVIEW_TOPICS = [
  { title: "Body Boundaries & Safe Secrets", category: "Safety & Autonomy", description: "Teaching kids that their body belongs to them, without fear or shame." },
  { title: "Big Feelings, Stress & Sadness", category: "Emotional Wellbeing", description: "How to check in when your child is overwhelmed, anxious, or withdrawn." },
  { title: "Family Changes & Divorce", category: "Family Transitions", description: "Reassuring your child with stability and honesty when home life shifts." },
  { title: "Growing Up & Body Curiosity", category: "Health & Development", description: "Age-appropriate, shame-free answers to tricky questions about growing bodies." },
  { title: "Online Strangers & Digital Kindness", category: "Digital Safety", description: "Helping kids spot uncomfortable online behavior and bring it to you early." },
];