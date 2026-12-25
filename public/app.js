const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const themeIcons = {
  sun: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLXN1biBwcmV2aWV3LWljb24iPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48cGF0aCBkPSJNMTIgMnYyIi8+PHBhdGggZD0iTTEyIDIwdjIiLz48cGF0aCBkPSJtNC45MyA0LjkzIDEuNDEgMS40MSIvPjxwYXRoIGQ9Im0xNy42NiAxNy42NiAxLjQxIDEuNDEiLz48cGF0aCBkPSJNMiAxMmgyIi8+PHBhdGggZD0iTTIwIDEyaDIiLz48cGF0aCBkPSJtNi4zNCAxNy42Ni0xLjQxIDEuNDEiLz48cGF0aCBkPSJtMTkuMDcgNC45My0xLjQxIDEuNDEiLz48L3N2Zz4=",
  moon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIGNsYXNzPSJsdWNpZGUgbHVjaWRlLW1vb24gcHJldmlldy1pY29uIj48cGF0aCBkPSJNMjAuOTg1IDEyLjQ4NmE5IDkgMCAxIDEtOS40NzMtOS40NzJjLjQwNS0uMDIyLjYxNy40Ni40MDIuODAzYTYgNiAwIDAgMCA4LjI2OCA4LjI2OGMuMzQ0LS4yMTUuODI1LS4wMDQuODAzLjQwMSIvPjwvc3ZnPg=="
};

const copy = {
  en: {
    navHome: "Home", navPlatform: "Platform", navAbout: "About", navFeatures: "Features",
    heroKicker: "Future-ready learning for every student",
    heroTitle: "Map your future. Stay in school. Learn together.",
    heroText: "A local-first educational platform that blends career planning, study organization, student collaboration, and accessibility tools.",
    startNow: "Start now", exploreFeatures: "Explore features",
    featuresKicker: "One connected learning space", featuresTitle: "Five platforms inside NEXORA",
    futureMap: "Future Map", futureMapDesc: "Assess personality, interests, and skills to build an educational roadmap.",
    staySchool: "Stay In School", staySchoolDesc: "Track goals, weekly progress, achievements, and study streaks.",
    studentHub: "Student Hub", studentHubDesc: "Create local discussions, study groups, and question threads.",
    inclusive: "Inclusive Learning", inclusiveDesc: "Adjust font size, contrast, and reading mode for easier study.",
    personalAssistant: "Personal Assistant", assistantDesc: "Ask Gemini questions and get help with PDF and image files.",
    voiceAssistant: "Voice Assistant — المساعد الصوتي", voiceAssistantDesc: "Talk naturally with NEXORA and control the platform by voice.",
    voiceStart: "Start conversation", voiceStop: "Stop conversation", voiceReconnect: "Reconnect", voiceNew: "New conversation",
    voiceListening: "Nexora is listening...", voiceProcessing: "Nexora is thinking...", voiceSpeaking: "Nexora is speaking...", voiceDisconnected: "Connection error",
    voiceReady: "Tap Nexora to start talking", voiceConnecting: "Connecting...", voiceMute: "Mute microphone", voiceUnmute: "Unmute microphone", voicePermission: "Microphone permission is required.", voiceConnectionError: "Voice connection failed. Try again.",
    voiceActionCancelled: "Action cancelled.", voiceActionFailed: "That action could not be completed.",
    voiceNoConversations: "Your voice conversations will appear here.", voiceHistory: "Conversation history", voiceClear: "Clear voice history",
    voiceClearConfirm: "Clear all voice conversations? This cannot be undone.", voiceDeleteConfirm: "Delete this voice conversation?",
    voiceTranscript: "Live transcript", voicePrivacy: "Voice transcripts are saved to your account. Permanent API keys never reach your browser.",
    voiceAttachFiles: "Choose PDF or image", voiceAttachHint: "Choose a file, start the voice conversation, then ask your question by voice.",
    ttsError: "Could not read the text aloud. Please try again.",
    newChat: "New chat", assistantMessagePh: "Ask your personal assistant", attachFiles: "Attach PDF or images",
    clearChats: "Delete all chats", deleteChat: "Delete chat", deleteChatConfirm: "Delete this conversation?", deleteAllChatsConfirm: "Delete all saved conversations? This cannot be undone.",
    nexoraName: "NEXORA", chatsDeleted: "Conversations deleted.",
    sendMessage: "Send", assistantPrivacy: "Messages are saved to your account. Attached files are sent to Google Gemini for this reply and are not stored.",
    assistantWelcome: "Hi! Ask a question or attach a PDF or image to get started.", assistantNoChats: "Your saved conversations will appear here.",
    assistantOlderMessages: "Showing the latest {count} messages for smoother scrolling.",
    assistantThinking: "Thinking...", assistantReady: "Your conversation is saved automatically.", assistantFileLimit: "Attach PDF or image files up to 20 MB in total.",
    assistantFileType: "Only PDF, JPEG, PNG, and WebP files are supported.", assistantSendError: "Could not send your message.",
    backToPlatform: "Back to platform", futureMapPoints: "Future Map points", schoolPoints: "Stay In School points",
    dashboard: "Dashboard", points: "Points", platforms: "Platforms", enter: "Enter",
    futureIntro: "Create a practical path from who you are to where you want to go.",
    personalityPh: "Your personality style", interestsPh: "Your interests", skillsPh: "Skills you have or want",
    careerPh: "Career to explore", universityPh: "University or major to explore", buildRoadmap: "Build roadmap",
    schoolIntro: "Turn study plans into visible weekly progress.",
    hubIntro: "Ask questions, post ideas, and build study momentum locally.",
    discussionPh: "Start a discussion or ask a question", postDiscussion: "Post",
    inclusiveIntro: "Tune the interface to match your reading needs.",
    fontSize: "Font size", highContrast: "High contrast", readingMode: "Reading mode",
    footerText: "Local educational platform for future-ready learners.",
    noRoadmap: "Complete the assessment to generate your roadmap.", noPosts: "No discussions yet. Start the first one.",
    futureCoachName: "NEXORA coach", futureChatTitle: "Ask the Future Map coach", futureChatHint: "Grounded in your assessment and roadmap — ask about courses, projects, or your next step.",
    futureChatPh: "Ask about your future, career, or roadmap", futureChatWelcome: "Ask me anything about your roadmap and I'll use your assessment to give you a practical answer.",
    futureChatNeedQuestion: "Write your question first.", futureChatNeedAuth: "Sign in to ask the Future Map coach.", futureChatBusy: "The coach is still answering your last question.",
    futureChatError: "The Future Map coach could not answer right now.", futureChatClearConfirm: "Delete this Future Map conversation?", futureChatCleared: "Future Map conversation deleted.", clearFutureChat: "Clear chat",
    day: "day", days: "days", hourSuffix: "h", active: "Active", completed: "Completed",
    due: "Due", noDueDate: "No due date", reopen: "Reopen", complete: "Complete", edit: "Edit", delete: "Delete", cancel: "Cancel",
    noGoals: "No goals yet.", noGoalsHint: "Add a study goal to start tracking progress.", noSessions: "No sessions",
    deadline: "Deadline", noDailyTasks: "No daily tasks yet.", noDailyTasksHint: "Add a task with priority and deadline.",
    goals: "Goals", tasks: "Tasks", pomodoros: "Pomodoros", unlocked: "Unlocked", lockedRequirement: "Locked until the requirement is met",
    firstGoalCompleted: "First Goal Completed", sevenDayStreak: "7-Day Streak", fiftyTasksCompleted: "50 Tasks Completed", hundredStudyHours: "100 Study Hours",
    firstStudySessionPlanned: "First Study Session Planned", firstPomodoroFinished: "First Pomodoro Finished", weeklyProgressFull: "Weekly Progress 100%", tenGoalsCompleted: "10 Goals Completed",
    focusSession: "Focus Session", shortBreak: "Short Break", running: "Running", ready: "Ready", paused: "Paused",
    clearSchoolConfirm: "Clear Stay In School local data?", focusCompleteToast: "Focus session complete. Study time recorded.", breakCompleteToast: "Break complete. Ready for another focus session.",
    studyStreak: "Study Streak", completedGoals: "Completed Goals", todayTasks: "Today's Tasks", studyHours: "Study Hours", achievements: "Achievements",
    studyGoals: "Study Goals", studyGoalPh: "Study goal", addGoal: "Add Goal", saveGoal: "Save Goal",
    weeklyPlanner: "Weekly Planner", subjectPh: "Subject", addSession: "Add Session", saveSession: "Save Session",
    dailyTaskManager: "Daily Task Manager", dailyTaskPh: "Daily task", addTask: "Add Task", saveTask: "Save Task",
    studyTimer: "Study Timer", start: "Start", pause: "Pause", resume: "Resume", reset: "Reset",
    studyProgress: "Study Progress", clearLocalData: "Clear Local Data", weekly: "Weekly", monthly: "Monthly", completedWork: "Completed Work", studyHoursByDay: "Study Hours by Day",
    monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday", sunday: "Sunday",
    high: "High", medium: "Medium", low: "Low",
    communityLevel: "Community Level", level: "Level", groupsJoined: "Groups Joined", postsCreated: "Posts Created", questionsAsked: "Questions Asked", answersGiven: "Answers Given", communityPoints: "Community Points",
    studyGroups: "Study Groups", groupNamePh: "Group name", shortDescriptionPh: "Short description", createGroup: "Create Group", saveGroup: "Save Group",
    discussionBoard: "Discussion Board", postTitlePh: "Post title", postBodyPh: "Share an update, idea, or question", createPost: "Create Post", savePost: "Save Post",
    questionsAnswers: "Questions & Answers", searchQuestionsPh: "Search questions", questionTitlePh: "Question title", questionDetailsPh: "Explain what you need help with", askQuestion: "Ask Question", saveQuestion: "Save Question",
    notesSharing: "Notes Sharing", noteTitlePh: "Note title", noteContentPh: "Write your note", createNote: "Create Note", saveNote: "Save Note",
    resourcesLibrary: "Resources Library", resourceTitlePh: "Resource title", resourceSubjectPh: "Your subject", resourceUrlPh: "Optional link or location", saveResource: "Save Resource", rewardSystem: "Reward System", addSubject: "+ Add", subjectLimit: "You can add up to 7 subjects.", noSubjects: "No subjects yet.", noResourcesInSubject: "No resources saved for this subject yet.",
    noDescription: "No description yet.", member: "You are a member", openGroup: "Open group", leave: "Leave", join: "Join", members: "members", myProgress: "My progress", groupProgress: "Group progress", noMembersYet: "No members yet.", progressPercent: "Progress percentage", saveProgress: "Save progress", noStudyGroups: "No study groups yet.", noStudyGroupsHint: "Create the first group for your class.",
    likes: "likes", created: "Created", unlike: "Unlike", like: "Like", noReplies: "No replies yet.", replyPostPh: "Reply to this post", reply: "Reply", noPostsYet: "No posts yet.", noPostsHint: "Create a post to start the discussion board.",
    answers: "answers", asked: "Asked", bestAnswer: "Best Answer", markBest: "Mark Best", noAnswers: "No answers yet.", answerQuestionPh: "Answer this question", answer: "Answer", noMatchingQuestions: "No matching questions.", noMatchingQuestionsHint: "Ask one or change the search.",
    noSharedNotes: "No shared notes yet.", noSharedNotesHint: "Create a note and organize it by subject.", notes: "notes", savedLocally: "Saved locally without a link", noResources: "No resources saved yet.", noResourcesHint: "Press + Add to add up to 7 subjects, then save resources for them.", locked: "Locked",
    groupStarter: "Group Starter", teamPlayer: "Team Player", firstPost: "First Post", helpfulAnswer: "Helpful Answer", bestAnswerBadge: "Best Answer", noteSharer: "Note Sharer", resourceCurator: "Resource Curator", communityLeader: "Community Leader", newMember: "New Member",
    accessibilityScore: "Accessibility Score", activeFeature: "active feature", activeFeatures: "active features", fontSizeTitle: "Font Size", contrast: "Contrast", theme: "Theme", reading: "Reading", colorTheme: "Color Theme",
    on: "On", off: "Off", dark: "Dark", light: "Light", defaultTheme: "Default", accessibilitySettings: "Accessibility Settings", decrease: "Decrease", increase: "Increase", resetFont: "Reset Font",
    displayModes: "Display Modes", highContrastMode: "High Contrast Mode", darkMode: "Dark Mode", readingModeTitle: "Reading Mode", dyslexiaMode: "Dyslexia-Friendly Mode",
    colorBlindSupport: "Color Blind Support", switchInstantly: "Switch instantly", protanopia: "Protanopia", deuteranopia: "Deuteranopia", tritanopia: "Tritanopia",
    keyboardNavigation: "Keyboard Navigation", shortcutTab: "Move between controls", shortcutActivate: "Activate focused controls", shortcutIncrease: "Increase font size", shortcutDecrease: "Decrease font size", shortcutReset: "Reset font size", shortcutContrast: "Toggle high contrast", shortcutDark: "Toggle dark mode", shortcutReading: "Toggle reading mode", shortcutDyslexia: "Toggle dyslexia mode",
    readablePreview: "Readable Preview", previewTitle: "Every student deserves a clear path to learning.", previewText: "Inclusive Learning adjusts the whole Nexora interface instantly, so students can choose the text size, spacing, contrast, color support, and reading style that helps them focus.",
    currentSettings: "Current Settings", resetAll: "Reset All", enabled: "Enabled", disabled: "Disabled", dyslexiaFriendly: "Dyslexia-friendly", colorBlindTheme: "Color blind theme",
    accountProfile: "Account Profile", accountInformation: "Account information", displayName: "Display name", accountId: "Account ID", age: "Age", country: "Country", educationLevel: "Education level", passwordNotShown: "Your password is private and is never shown here.", pointsProgress: "Points & progress", learningPoints: "Learning points", totalPoints: "Total points", weeklyProgress: "Weekly progress", monthlyProgress: "Monthly progress", learningSummary: "Learning summary", badges: "Badges",
    authLoginKicker: "Student login", authLoginTitle: "Welcome back", authLoginDescription: "Sign in to continue your points, progress, plans, and settings.", authRegisterKicker: "New student account", authRegisterTitle: "Create your account", authRegisterDescription: "Create an account to save your points, progress, plans, and settings.", authNameLabel: "Account display name", authNamePlaceholder: "Your name on NEXORA", authPasswordLabel: "Password", authPasswordPlaceholder: "At least 4 letters or digits", passwordLettersDigits: "Use at least 4 letters or digits (no spaces or symbols).", authLoginSubmit: "Sign in", authRegisterSubmit: "Create account", authNoAccount: "New to NEXORA?", authCreateLink: "Create an account", authHaveAccount: "Already have an account?", authLoginLink: "Sign in", authSigningIn: "Signing in...", authCreating: "Creating account...", authLoggedOut: "Logged out. Sign in again to continue.",
    adminDashboard: "Admin dashboard", adminDashboardIntro: "Account activity across NEXORA.", adminAccounts: "Registered accounts", refresh: "Refresh", totalAccounts: "Total accounts", activeAccounts: "Active now", inactiveAccounts: "Inactive", lastLogin: "Last login", never: "Never", adminProgress: "Progress", adminTotalPoints: "Total points", adminGoalsDone: "Goals completed", adminTasksDone: "Tasks completed", adminStudyHours: "Study hours", adminStreak: "Study streak", adminPointsBreakdown: "Points: Learning {learning} • School {school} • Community {community}", adminDeleteAccount: "Delete account", adminDeleteConfirm: "Delete this account and all its saved data? This cannot be undone.",
    faceIdLogin: "Face ID", faceIdVerifying: "Verifying Face ID...", faceIdCancelled: "Face ID was cancelled.", faceIdSuccess: "Face ID verified. Welcome back!", faceIdFailed: "Face ID sign-in failed. Try again or use your password.", faceIdUnsupported: "Face ID is not supported in this browser.", faceIdNotSetup: "No Face ID is registered for this account yet. Sign in with your password, then add Face ID from your profile.", faceIdOriginMismatch: "Face ID is available at {origin}. Open NEXORA there and try again.",
    faceIdManagement: "Face ID & passkeys", faceIdManagementHint: "Add Face ID to sign in without typing your password. Your device verifies your face locally; NEXORA only stores a public key.", currentPassword: "Current password", currentPasswordPlaceholder: "Enter your current password", addFaceId: "Add Face ID", addingFaceId: "Waiting for your device...", addFaceIdSuccess: "Face ID was added to your account.", addFaceIdFailed: "Face ID could not be added. Try again.", removePasskey: "Remove", removePasskeyConfirm: "Remove this Face ID credential?", passkeyRemoved: "Face ID credential removed.", passkeyPasswordRequired: "Enter your current password first.", passkeysEmpty: "No Face ID credentials yet.", passkeyRegisteredOn: "Added {date}", passkeyLastUsed: "Last used {date}", passkeyNeverUsed: "Never used", passkeyThisDevice: "This device", passkeySynced: "Synced passkey", passkeyUnnamed: "Face ID", passkeyLimit: "You can register up to 10 Face ID credentials.", passkeyRegistrationCancelled: "Face ID setup was cancelled."
  },
  ar: {
    authLoginKicker: "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644", authLoginTitle: "\u0623\u0647\u0644\u0627\u064b \u0628\u0643 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649", authLoginDescription: "\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0644\u0644\u0627\u0633\u062a\u0645\u0631\u0627\u0631 \u0641\u064a \u0646\u0642\u0627\u0637\u0643 \u0648\u062a\u0642\u062f\u0645\u0643 \u0648\u062e\u0637\u0637\u0643 \u0648\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0643.", authRegisterKicker: "\u062d\u0633\u0627\u0628 \u0637\u0627\u0644\u0628 \u062c\u062f\u064a\u062f", authRegisterTitle: "\u0623\u0646\u0634\u0626 \u062d\u0633\u0627\u0628\u0643", authRegisterDescription: "\u0623\u0646\u0634\u0626 \u062d\u0633\u0627\u0628\u0627\u064b \u0644\u062d\u0641\u0638 \u0646\u0642\u0627\u0637\u0643 \u0648\u062a\u0642\u062f\u0645\u0643 \u0648\u062e\u0637\u0637\u0643 \u0648\u0625\u0639\u062f\u0627\u062f\u0627\u062a\u0643.", authNameLabel: "\u0627\u0633\u0645 \u0627\u0644\u062d\u0633\u0627\u0628", authNamePlaceholder: "\u0627\u0633\u0645\u0643 \u0639\u0644\u0649 NEXORA", authPasswordLabel: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631", authPasswordPlaceholder: "4 \u062d\u0631\u0648\u0641 \u0623\u0648 \u0623\u0631\u0642\u0627\u0645 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644", authLoginSubmit: "\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644", authRegisterSubmit: "\u0625\u0646\u0634\u0627\u0621 \u062d\u0633\u0627\u0628", authNoAccount: "\u0644\u064a\u0633 \u0644\u062f\u064a\u0643 \u062d\u0633\u0627\u0628\u061f", authCreateLink: "\u0623\u0646\u0634\u0626 \u062d\u0633\u0627\u0628\u0627\u064b", authHaveAccount: "\u0644\u062f\u064a\u0643 \u062d\u0633\u0627\u0628 \u0628\u0627\u0644\u0641\u0639\u0644\u061f", authLoginLink: "\u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643", authSigningIn: "\u062c\u0627\u0631\u064d \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644...", authCreating: "\u062c\u0627\u0631\u064d \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062d\u0633\u0627\u0628...", authLoggedOut: "\u062a\u0645 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062e\u0631\u0648\u062c. \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0644\u0644\u0645\u062a\u0627\u0628\u0639\u0629.", adminDashboard: "\u0644\u0648\u062d\u0629 \u0627\u0644\u0645\u062f\u064a\u0631", adminDashboardIntro: "\u0645\u062a\u0627\u0628\u0639\u0629 \u062d\u0633\u0627\u0628\u0627\u062a NEXORA \u0648\u0646\u0634\u0627\u0637\u0647\u0627.", adminAccounts: "\u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a \u0627\u0644\u0645\u0633\u062c\u0644\u0629", refresh: "\u062a\u062d\u062f\u064a\u062b", totalAccounts: "\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a", activeAccounts: "\u0646\u0634\u0637 \u0627\u0644\u0622\u0646", inactiveAccounts: "\u063a\u064a\u0631 \u0646\u0634\u0637", lastLogin: "\u0622\u062e\u0631 \u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644", never: "\u0644\u0645 \u064a\u0633\u062c\u0644 \u062f\u062e\u0648\u0644", adminProgress: "\u0627\u0644\u062a\u0642\u062f\u0645", adminTotalPoints: "\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0646\u0642\u0627\u0637", adminGoalsDone: "\u0627\u0644\u0623\u0647\u062f\u0627\u0641 \u0627\u0644\u0645\u0643\u062a\u0645\u0644\u0629", adminTasksDone: "\u0627\u0644\u0645\u0647\u0627\u0645 \u0627\u0644\u0645\u0643\u062a\u0645\u0644\u0629", adminStudyHours: "\u0633\u0627\u0639\u0627\u062a \u0627\u0644\u0645\u0630\u0627\u0643\u0631\u0629", adminStreak: "\u0633\u0644\u0633\u0644\u0629 \u0627\u0644\u062f\u0631\u0627\u0633\u0629", adminPointsBreakdown: "\u0627\u0644\u0646\u0642\u0627\u0637: \u0627\u0644\u062a\u0639\u0644\u0645 {learning} \u2022 \u0627\u0644\u0645\u062f\u0631\u0633\u0629 {school} \u2022 \u0627\u0644\u0645\u062c\u062a\u0645\u0639 {community}", adminDeleteAccount: "\u062d\u0630\u0641 \u0627\u0644\u062d\u0633\u0627\u0628", adminDeleteConfirm: "\u0647\u0644 \u062a\u0631\u064a\u062f \u062d\u0630\u0641 \u0647\u0630\u0627 \u0627\u0644\u062d\u0633\u0627\u0628 \u0648\u0643\u0644 \u0628\u064a\u0627\u0646\u0627\u062a\u0647 \u0646\u0647\u0627\u0626\u064a\u064b\u0627\u061f \u0644\u0627 \u064a\u0645\u0643\u0646 \u0627\u0644\u062a\u0631\u0627\u062c\u0639 \u0639\u0646 \u0630\u0644\u0643.",
    members: "\u0639\u0636\u0648", myProgress: "\u062a\u0642\u062f\u0645\u064a", groupProgress: "\u062a\u0642\u062f\u0645 \u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0629", noMembersYet: "\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0639\u0636\u0627\u0621 \u0628\u0639\u062f.", progressPercent: "\u0646\u0633\u0628\u0629 \u0627\u0644\u062a\u0642\u062f\u0645", saveProgress: "\u062d\u0641\u0638 \u0627\u0644\u062a\u0642\u062f\u0645",
    faceIdLogin: "بصمة الوجه", faceIdVerifying: "جارٍ التحقق من بصمة الوجه...", faceIdCancelled: "تم إلغاء بصمة الوجه.", faceIdSuccess: "تم التحقق من بصمة الوجه. أهلاً بعودتك!", faceIdFailed: "تعذر تسجيل الدخول ببصمة الوجه. حاول مرة أخرى أو استخدم كلمة المرور.", faceIdUnsupported: "بصمة الوجه غير مدعومة في هذا المتصفح.", faceIdNotSetup: "لم يتم تسجيل بصمة وجه لهذا الحساب بعد. سجّل الدخول بكلمة المرور ثم أضف بصمة الوجه من ملفك.", faceIdOriginMismatch: "بصمة الوجه متاحة على {origin}. افتح NEXORA هناك وحاول مرة أخرى.",
    faceIdManagement: "بصمة الوجه ومفاتيح المرور", faceIdManagementHint: "أضف بصمة الوجه لتسجيل الدخول دون كتابة كلمة المرور. يتحقق جهازك من وجهك محلياً، ولا يحفظ NEXORA سوى المفتاح العام.", currentPassword: "كلمة المرور الحالية", currentPasswordPlaceholder: "أدخل كلمة المرور الحالية", addFaceId: "إضافة بصمة الوجه", addingFaceId: "بانتظار جهازك...", addFaceIdSuccess: "تمت إضافة بصمة الوجه إلى حسابك.", addFaceIdFailed: "تعذرت إضافة بصمة الوجه. حاول مرة أخرى.", removePasskey: "إزالة", removePasskeyConfirm: "هل تريد إزالة بصمة الوجه هذه؟", passkeyRemoved: "تمت إزالة بصمة الوجه.", passkeyPasswordRequired: "أدخل كلمة المرور الحالية أولاً.", passkeysEmpty: "لا توجد بصمات وجه بعد.", passkeyRegisteredOn: "أضيفت في {date}", passkeyLastUsed: "آخر استخدام {date}", passkeyNeverUsed: "لم تُستخدم بعد", passkeyThisDevice: "هذا الجهاز", passkeySynced: "مفتاح مرور متزامن", passkeyUnnamed: "بصمة الوجه", passkeyLimit: "يمكنك تسجيل حتى 10 بصمات وجه.", passkeyRegistrationCancelled: "تم إلغاء إعداد بصمة الوجه.",
    navHome: "الرئيسية", navPlatform: "المنصة", navAbout: "عن نكسورا", navFeatures: "المزايا",
    heroKicker: "تعلم جاهز للمستقبل لكل طالب",
    heroTitle: "ارسم مستقبلك. استمر في الدراسة. تعلم مع الآخرين.",
    heroText: "منصة تعليمية محلية تجمع تخطيط المستقبل وتنظيم الدراسة والتعاون الطلابي وأدوات الوصول.",
    startNow: "ابدأ الآن", exploreFeatures: "استكشف المزايا",
    featuresKicker: "مساحة تعلم واحدة", featuresTitle: "خمس منصات داخل NEXORA",
    futureMap: "خريطة المستقبل", futureMapDesc: "قيّم شخصيتك واهتماماتك ومهاراتك لبناء مسار تعليمي.",
    staySchool: "ابق في المدرسة", staySchoolDesc: "تابع الأهداف والتقدم الأسبوعي والإنجازات وسلسلة الدراسة.",
    studentHub: "مركز الطلاب", studentHubDesc: "أنشئ نقاشات ومجموعات دراسة وأسئلة محلية.",
    inclusive: "تعلم شامل", inclusiveDesc: "اضبط حجم الخط والتباين ووضع القراءة لتعلم أسهل.",
    personalAssistant: "المساعد الشخصي", assistantDesc: "اسأل Gemini واحصل على مساعدة في ملفات PDF والصور.",
    voiceAssistant: "المساعد الصوتي — Voice Assistant", voiceAssistantDesc: "تحدث مع نكسورا بشكل طبيعي وتحكم في المنصة بصوتك.",
    voiceStart: "بدء المحادثة", voiceStop: "إيقاف المحادثة", voiceReconnect: "إعادة الاتصال", voiceNew: "محادثة جديدة",
    voiceListening: "نكسورا يستمع...", voiceProcessing: "نكسورا يفكر...", voiceSpeaking: "نكسورا يتحدث...", voiceDisconnected: "خطأ في الاتصال",
    voiceReady: "اضغط على نكسورا لبدء الحديث", voiceConnecting: "جار الاتصال...", voiceMute: "كتم الميكروفون", voiceUnmute: "إلغاء كتم الميكروفون", voicePermission: "يلزم السماح باستخدام الميكروفون.", voiceConnectionError: "فشل الاتصال. حاول مرة أخرى.",
    voiceActionCancelled: "اتلغى الأمر.", voiceActionFailed: "مش قادرين ننفذ الأمر ده.",
    voiceNoConversations: "ستظهر محادثاتك الصوتية هنا.", voiceHistory: "سجل المحادثات", voiceClear: "مسح سجل الصوت",
    voiceClearConfirm: "هل تريد مسح كل المحادثات الصوتية؟ لا يمكن التراجع عن ذلك.", voiceDeleteConfirm: "هل تريد حذف هذه المحادثة الصوتية؟",
    voiceTranscript: "النص المباشر", voicePrivacy: "يتم حفظ نصوص الصوت في حسابك. لا تصل مفاتيح API الدائمة إلى متصفحك.",
    voiceAttachFiles: "اختر PDF أو صورة", voiceAttachHint: "اختر الملف، ابدأ المحادثة الصوتية، ثم اسأل بصوتك.",
    ttsError: "تعذر قراءة النص بصوتك. حاول مرة أخرى.",
    newChat: "محادثة جديدة", assistantMessagePh: "اسأل مساعدك الشخصي", attachFiles: "أرفق PDF أو صورا",
    clearChats: "مسح كل المحادثات", deleteChat: "حذف المحادثة", deleteChatConfirm: "هل تريد حذف هذه المحادثة؟", deleteAllChatsConfirm: "هل تريد حذف كل المحادثات المحفوظة؟ لا يمكن التراجع عن ذلك.",
    nexoraName: "نكسورا", chatsDeleted: "تم حذف المحادثات.",
    sendMessage: "إرسال", assistantPrivacy: "تُحفظ الرسائل في حسابك. تُرسل الملفات إلى Google Gemini للرد ولا تُخزّن.",
    assistantWelcome: "أهلا! اكتب سؤالك أو أرفق ملف PDF أو صورة للبدء.", assistantNoChats: "ستظهر محادثاتك المحفوظة هنا.",
    assistantOlderMessages: "يتم عرض آخر {count} رسالة لتسهيل التمرير.",
    assistantThinking: "جاري التفكير...", assistantReady: "تُحفظ المحادثة تلقائيا.", assistantFileLimit: "حجم ملفات PDF أو الصور لازم يكون حتى 20 ميجابايت بإجمالي.",
    assistantFileType: "الصيغ المدعومة هي PDF وJPEG وPNG وWebP فقط.", assistantSendError: "تعذر إرسال رسالتك.",
    backToPlatform: "العودة للمنصة", futureMapPoints: "نقاط خريطة المستقبل", schoolPoints: "نقاط ابق في المدرسة",
    dashboard: "لوحة التحكم", points: "النقاط", platforms: "المنصات", enter: "دخول",
    futureIntro: "اصنع مسارا عمليا من قدراتك الحالية إلى هدفك القادم.",
    personalityPh: "نمط شخصيتك", interestsPh: "اهتماماتك", skillsPh: "مهاراتك الحالية أو المطلوبة",
    careerPh: "مهنة تريد استكشافها", universityPh: "جامعة أو تخصص للاستكشاف", buildRoadmap: "ابن الخريطة",
    schoolIntro: "حوّل خطط الدراسة إلى تقدم أسبوعي واضح.",
    hubIntro: "اطرح الأسئلة وانشر الأفكار وابن الزخم محليا.",
    discussionPh: "ابدأ نقاشا أو اطرح سؤالا", postDiscussion: "نشر",
    inclusiveIntro: "اضبط الواجهة بما يناسب احتياجات القراءة.",
    fontSize: "حجم الخط", highContrast: "تباين عال", readingMode: "وضع القراءة",
    footerText: "منصة تعليمية محلية لطلاب مستعدين للمستقبل.",
    noRoadmap: "أكمل التقييم لإنشاء خريطتك.", noPosts: "لا توجد نقاشات بعد. ابدأ الأول.",
    futureCoachName: "مدرب نكسورا", futureChatTitle: "اسأل مدرب خريطة المستقبل", futureChatHint: "بيرد بناءً على تقييمك وخطتك — اسأل عن كورسات أو مشروعات أو خطوتك الجاية.",
    futureChatPh: "اسأل عن مستقبلك أو مسارك أو خريطتك", futureChatWelcome: "اسألني أي حاجة عن خريطتك وهرد عليك بإجابة عملية مبنية على تقييمك.",
    futureChatNeedQuestion: "اكتب سؤالك أولاً.", futureChatNeedAuth: "سجّل دخولك عشان تسأل مدرب خريطة المستقبل.", futureChatBusy: "المدرب لسه بيرد على سؤالك السابق.",
    futureChatError: "مدرب خريطة المستقبل مش قادر يرد دلوقتي.", futureChatClearConfirm: "تمسح محادثة خريطة المستقبل؟", futureChatCleared: "اتمسحت محادثة خريطة المستقبل.", clearFutureChat: "امسح المحادثة",
    day: "يوم", days: "أيام", hourSuffix: "س", active: "نشط", completed: "مكتمل",
    due: "الموعد", noDueDate: "لا يوجد موعد", reopen: "إعادة فتح", complete: "إكمال", edit: "تعديل", delete: "حذف", cancel: "إلغاء",
    noGoals: "لا توجد أهداف بعد.", noGoalsHint: "أضف هدف دراسة لبدء متابعة التقدم.", noSessions: "لا توجد جلسات",
    deadline: "الموعد النهائي", noDailyTasks: "لا توجد مهام يومية بعد.", noDailyTasksHint: "أضف مهمة مع الأولوية والموعد.",
    goals: "الأهداف", tasks: "المهام", pomodoros: "جلسات التركيز", unlocked: "مفتوح", lockedRequirement: "مغلق حتى يتحقق الشرط",
    firstGoalCompleted: "أول هدف مكتمل", sevenDayStreak: "سلسلة 7 أيام", fiftyTasksCompleted: "50 مهمة مكتملة", hundredStudyHours: "100 ساعة دراسة",
    firstStudySessionPlanned: "أول جلسة دراسة مخططة", firstPomodoroFinished: "أول جلسة تركيز مكتملة", weeklyProgressFull: "تقدم أسبوعي 100%", tenGoalsCompleted: "10 أهداف مكتملة",
    focusSession: "جلسة تركيز", shortBreak: "استراحة قصيرة", running: "قيد التشغيل", ready: "جاهز", paused: "متوقف مؤقتا",
    clearSchoolConfirm: "هل تريد مسح بيانات ابق في المدرسة المحلية؟", focusCompleteToast: "اكتملت جلسة التركيز وتم تسجيل وقت الدراسة.", breakCompleteToast: "انتهت الاستراحة. جاهز لجلسة تركيز أخرى.",
    studyStreak: "سلسلة الدراسة", completedGoals: "الأهداف المكتملة", todayTasks: "مهام اليوم", studyHours: "ساعات الدراسة", achievements: "الإنجازات",
    studyGoals: "أهداف الدراسة", studyGoalPh: "هدف الدراسة", addGoal: "إضافة هدف", saveGoal: "حفظ الهدف",
    weeklyPlanner: "المخطط الأسبوعي", subjectPh: "المادة", addSession: "إضافة جلسة", saveSession: "حفظ الجلسة",
    dailyTaskManager: "مدير المهام اليومية", dailyTaskPh: "مهمة يومية", addTask: "إضافة مهمة", saveTask: "حفظ المهمة",
    studyTimer: "مؤقت الدراسة", start: "بدء", pause: "إيقاف مؤقت", resume: "استئناف", reset: "إعادة ضبط",
    studyProgress: "تقدم الدراسة", clearLocalData: "مسح البيانات المحلية", weekly: "أسبوعي", monthly: "شهري", completedWork: "العمل المكتمل", studyHoursByDay: "ساعات الدراسة حسب اليوم",
    monday: "الاثنين", tuesday: "الثلاثاء", wednesday: "الأربعاء", thursday: "الخميس", friday: "الجمعة", saturday: "السبت", sunday: "الأحد",
    high: "عالية", medium: "متوسطة", low: "منخفضة",
    communityLevel: "مستوى المجتمع", level: "المستوى", groupsJoined: "المجموعات المنضم إليها", postsCreated: "المنشورات المنشأة", questionsAsked: "الأسئلة المطروحة", answersGiven: "الإجابات المقدمة", communityPoints: "نقاط المجتمع",
    studyGroups: "مجموعات الدراسة", groupNamePh: "اسم المجموعة", shortDescriptionPh: "وصف قصير", createGroup: "إنشاء مجموعة", saveGroup: "حفظ المجموعة",
    discussionBoard: "لوحة النقاش", postTitlePh: "عنوان المنشور", postBodyPh: "شارك تحديثا أو فكرة أو سؤالا", createPost: "إنشاء منشور", savePost: "حفظ المنشور",
    questionsAnswers: "الأسئلة والإجابات", searchQuestionsPh: "ابحث في الأسئلة", questionTitlePh: "عنوان السؤال", questionDetailsPh: "اشرح ما تحتاج مساعدة فيه", askQuestion: "طرح سؤال", saveQuestion: "حفظ السؤال",
    notesSharing: "مشاركة الملاحظات", noteTitlePh: "عنوان الملاحظة", noteContentPh: "اكتب ملاحظتك", createNote: "إنشاء ملاحظة", saveNote: "حفظ الملاحظة",
    resourcesLibrary: "مكتبة الموارد", resourceTitlePh: "عنوان المورد", resourceSubjectPh: "المادة بتاعتك", resourceUrlPh: "رابط أو مكان اختياري", saveResource: "حفظ المورد", rewardSystem: "نظام المكافآت", addSubject: "+ إضافة", subjectLimit: "يمكنك إضافة 7 مواد بالكتير.", noSubjects: "لسه مفيش مواد.", noResourcesInSubject: "لسه مفيش موارد للمادة دي.",
    noDescription: "لا يوجد وصف بعد.", member: "أنت عضو", openGroup: "مجموعة مفتوحة", leave: "مغادرة", join: "انضمام", noStudyGroups: "لا توجد مجموعات دراسة بعد.", noStudyGroupsHint: "أنشئ أول مجموعة لفصلك.",
    likes: "إعجابات", created: "تم الإنشاء", unlike: "إلغاء الإعجاب", like: "إعجاب", noReplies: "لا توجد ردود بعد.", replyPostPh: "رد على هذا المنشور", reply: "رد", noPostsYet: "لا توجد منشورات بعد.", noPostsHint: "أنشئ منشورا لبدء لوحة النقاش.",
    answers: "إجابات", asked: "تم السؤال", bestAnswer: "أفضل إجابة", markBest: "تحديد كأفضل", noAnswers: "لا توجد إجابات بعد.", answerQuestionPh: "أجب عن هذا السؤال", answer: "إجابة", noMatchingQuestions: "لا توجد أسئلة مطابقة.", noMatchingQuestionsHint: "اطرح سؤالا أو غير البحث.",
    noSharedNotes: "لا توجد ملاحظات مشتركة بعد.", noSharedNotesHint: "أنشئ ملاحظة ونظمها حسب المادة.", notes: "ملاحظات", savedLocally: "محفوظ محليا بدون رابط", noResources: "لسه مفيش موارد محفوظة.", noResourcesHint: "ادوس + إضافة وضيف لحد 7 مواد، وبعدها احفظ مواردك.", locked: "مغلق",
    groupStarter: "بادئ المجموعات", teamPlayer: "لاعب فريق", firstPost: "أول منشور", helpfulAnswer: "إجابة مفيدة", bestAnswerBadge: "أفضل إجابة", noteSharer: "مشارك الملاحظات", resourceCurator: "منظم الموارد", communityLeader: "قائد المجتمع", newMember: "عضو جديد",
    accessibilityScore: "درجة الوصول", activeFeature: "ميزة نشطة", activeFeatures: "ميزات نشطة", fontSizeTitle: "حجم الخط", contrast: "التباين", theme: "المظهر", reading: "القراءة", colorTheme: "ثيم الألوان",
    on: "تشغيل", off: "إيقاف", dark: "داكن", light: "فاتح", defaultTheme: "الافتراضي", accessibilitySettings: "إعدادات الوصول", decrease: "تصغير", increase: "تكبير", resetFont: "إعادة ضبط الخط",
    displayModes: "أوضاع العرض", highContrastMode: "وضع التباين العالي", darkMode: "الوضع الداكن", readingModeTitle: "وضع القراءة", dyslexiaMode: "وضع مناسب لعسر القراءة",
    colorBlindSupport: "دعم عمى الألوان", switchInstantly: "تبديل فوري", protanopia: "بروتانوبيا", deuteranopia: "ديوترانوبيا", tritanopia: "تريتانوبيا",
    keyboardNavigation: "التنقل بلوحة المفاتيح", shortcutTab: "التنقل بين عناصر التحكم", shortcutActivate: "تفعيل العنصر المحدد", shortcutIncrease: "تكبير حجم الخط", shortcutDecrease: "تصغير حجم الخط", shortcutReset: "إعادة ضبط حجم الخط", shortcutContrast: "تبديل التباين العالي", shortcutDark: "تبديل الوضع الداكن", shortcutReading: "تبديل وضع القراءة", shortcutDyslexia: "تبديل وضع عسر القراءة",
    readablePreview: "معاينة القراءة", previewTitle: "كل طالب يستحق طريقا واضحا للتعلم.", previewText: "يضبط تعلم شامل واجهة نكسورا بالكامل فوريا، حتى يختار الطلاب حجم النص والتباعد والتباين ودعم الألوان وأسلوب القراءة الذي يساعدهم على التركيز.",
    currentSettings: "الإعدادات الحالية", resetAll: "إعادة ضبط الكل", enabled: "مفعل", disabled: "غير مفعل", dyslexiaFriendly: "مناسب لعسر القراءة", colorBlindTheme: "ثيم عمى الألوان",
    accountProfile: "ملف الحساب", accountInformation: "بيانات الحساب", displayName: "اسم العرض", accountId: "معرف الحساب", age: "العمر", country: "الدولة", educationLevel: "المرحلة التعليمية", passwordNotShown: "كلمة المرور خاصة ولا تُعرض هنا.", pointsProgress: "النقاط والتقدم", learningPoints: "نقاط التعلم", totalPoints: "إجمالي النقاط", weeklyProgress: "التقدم الأسبوعي", monthlyProgress: "التقدم الشهري", learningSummary: "ملخص التعلم", badges: "الشارات"
  }
};

Object.assign(copy.en, {
  groupChat: "Group chat", startGroupChat: "Start the conversation with your group.", groupMessagePh: "Write to the group", send: "Send", attachImage: "Attach image", imagePreview: "Image preview", downloadImage: "Download image", close: "Close", imageTooLarge: "Choose a PNG, JPEG, WebP, or GIF image no larger than 1 MB.", imageReadError: "The image could not be read.", invalidLink: "Enter a valid website link.", otpCode: "OTP code", otpCodePh: "6-digit code", forgotPassword: "Forgot password?", backToSignIn: "Back to sign in", passwordRecovery: "Password recovery", passwordReset: "Password reset", resetPasswordTitle: "Reset your password", newPasswordTitle: "Create a new password", recoveryDescription: "Enter your account ID and the Gmail address registered with the account.", resetDescription: "Enter the OTP sent to your Gmail and choose a new password.", sendOtp: "Send OTP code", changePassword: "Change password", newPassword: "New password", needAccount: "Need an account?", otpSent: "A six-digit code was sent to your Gmail address.", passwordChanged: "Password changed. You can sign in now."
});
Object.assign(copy.ar, {
  groupChat: "دردشة المجموعة", startGroupChat: "ابدأ الحديث مع أعضاء المجموعة.", groupMessagePh: "اكتب للمجموعة", send: "إرسال", attachImage: "إرفاق صورة", imagePreview: "معاينة الصورة", downloadImage: "تنزيل الصورة", close: "إغلاق", imageTooLarge: "اختر صورة PNG أو JPEG أو WebP أو GIF بحجم لا يتجاوز 1 ميجابايت.", imageReadError: "تعذرت قراءة الصورة.", invalidLink: "أدخل رابط موقع صحيح.", otpCode: "رمز التحقق", otpCodePh: "رمز من 6 أرقام", forgotPassword: "نسيت كلمة المرور؟", backToSignIn: "العودة لتسجيل الدخول", passwordRecovery: "استعادة كلمة المرور", passwordReset: "إعادة تعيين كلمة المرور", resetPasswordTitle: "استعد كلمة المرور", newPasswordTitle: "أنشئ كلمة مرور جديدة", recoveryDescription: "أدخل معرف الحساب وبريد Gmail المسجل للحساب.", resetDescription: "أدخل رمز التحقق المرسل إلى Gmail ثم اختر كلمة مرور جديدة.", sendOtp: "إرسال رمز التحقق", changePassword: "تغيير كلمة المرور", newPassword: "كلمة المرور الجديدة", needAccount: "تحتاج حسابًا؟", otpSent: "تم إرسال رمز مكوّن من 6 أرقام إلى بريد Gmail.", passwordChanged: "تم تغيير كلمة المرور. يمكنك تسجيل الدخول الآن."
});

Object.assign(copy.en, {
  replyToMessage: "Reply to message", replyingTo: "Replying to", voiceMessage: "Voice message", recordVoice: "Record voice message", stopVoice: "Stop recording", voiceReady: "Recording ready — send or delete it", voiceRecording: "Recording… {time}", voiceTooLong: "Voice messages can be up to 1 minute 30 seconds.", voiceError: "Voice recording is unavailable. Allow microphone access and try again.", voiceTooLarge: "The recording is too large to save.", cairoTime: "Cairo time"
});
Object.assign(copy.ar, {
  replyToMessage: "رد على الرسالة", replyingTo: "رد على", voiceMessage: "رسالة صوتية", recordVoice: "تسجيل رسالة صوتية", stopVoice: "إيقاف التسجيل", voiceReady: "التسجيل جاهز — ابعته أو امسحه", voiceRecording: "جارٍ التسجيل… {time}", voiceTooLong: "الرسالة الصوتية حتى دقيقة ونص.", voiceError: "التسجيل غير متاح. اسمح بالمايكروفون وحاول مرة أخرى.", voiceTooLarge: "التسجيل كبير جداً ولا يمكن حفظه.", cairoTime: "توقيت القاهرة"
});

Object.assign(copy.en, {
  faceScanTitle: "Face scan", faceScanHint: "Save your face scan to this account. The camera is used only while you scan; encrypted scan templates are saved for this account.", faceScanAdd: "Add another face scan", faceScanRemove: "Remove face scans", faceScanStarting: "Starting camera…", faceScanPrivacy: "The camera stream stays on this device; only normalized, encrypted scan templates are sent to your account.", faceScanCameraTitle: "Center your face in the frame", faceScanCancel: "Cancel", faceScanLowLight: "Too dark or too flat — move toward a light source and hold still…", faceScanUnsupported: "Camera access is not available in this browser.", faceScanSecureContext: "Open NEXORA over HTTPS to use the camera.", faceScanFound: "Face found — reading scan ({current}/{total})…", faceScanPosition: "Place one face inside the guide and look at the camera…", faceScanNoFace: "Camera is ready. Place your face in the frame…", faceScanClear: "We could not get a clear face scan. Improve the light and look at the camera.", faceScanSaved: "Face scan saved for this account.", faceScanEmpty: "No face scan saved yet.", faceScanCount: "Saved face scans: {count}", faceScanOpening: "Opening camera for face scan…", faceScanNameFirst: "Enter your account name first, then scan your face.", faceScanVerified: "Face verified. Welcome back!", faceScanFailed: "Face sign-in failed. Use your password instead.", faceScanPassword: "Enter your current password first.", faceScanSaveFailed: "Face scan could not be saved.", faceScanRemoveConfirm: "Remove the saved face scans from this account?", faceScanRemoved: "Face scans removed."
});
Object.assign(copy.ar, {
  authPasswordPlaceholder: "4 حروف أو أرقام على الأقل", passwordLettersDigits: "استخدم 4 حروف أو أرقام على الأقل بدون مسافات أو رموز.", faceScanTitle: "بصمة الوجه", faceScanHint: "احفظ بصمة وجهك لهذا الحساب. تُستخدم الكاميرا أثناء الالتقاط فقط، ويُحفظ قوالب مشفّرة لهذا الحساب.", faceScanAdd: "إضافة بصمة وجه أخرى", faceScanRemove: "إزالة بصمات الوجه", faceScanStarting: "جارٍ تشغيل الكاميرا…", faceScanPrivacy: "بث الكاميرا يبقى على جهازك، ويُرسل قوالب بصمة موحّدة ومشفّرة فقط إلى حسابك.", faceScanCameraTitle: "وسّط وجهك داخل الإطار", faceScanCancel: "إلغاء", faceScanLowLight: "الإضاءة ضعيفة أو الصورة مسطّحة — اقترب من مصدر ضوء وثبّت رأسك…", faceScanUnsupported: "الكاميرا غير متاحة في هذا المتصفح.", faceScanSecureContext: "افتح NEXORA عبر HTTPS لاستخدام الكاميرا.", faceScanFound: "تم العثور على الوجه — جارٍ قراءة البصمة ({current}/{total})…", faceScanPosition: "ضع وجهك داخل الإطار وانظر إلى الكاميرا…", faceScanNoFace: "الكاميرا جاهزة. ضع وجهك داخل الإطار…", faceScanClear: "تعذر التقاط بصمة واضحة. حسّن الإضاءة وانظر إلى الكاميرا.", faceScanSaved: "تم حفظ بصمة الوجه لهذا الحساب.", faceScanEmpty: "لم يتم حفظ بصمة وجه بعد.", faceScanCount: "عدد بصمات الوجه المحفوظة: {count}", faceScanOpening: "جارٍ فتح الكاميرا لالتقاط بصمة الوجه…", faceScanNameFirst: "أدخل اسم الحساب أولًا ثم التقط بصمة وجهك.", faceScanVerified: "تم التحقق من بصمة الوجه. أهلاً بعودتك!", faceScanFailed: "لم تتطابق بصمة الوجه. وسّط وجهك داخل الإطار وحسّن الإضاءة وحاول مرة أخرى، أو استخدم كلمة المرور.", faceScanPassword: "أدخل كلمة المرور الحالية أولًا.", faceScanSaveFailed: "تعذر حفظ بصمة الوجه.", faceScanRemoveConfirm: "هل تريد إزالة بصمات الوجه المحفوظة من هذا الحساب؟", faceScanRemoved: "تمت إزالة بصمات الوجه."
});

Object.assign(copy.en, {
  exam: "Exam", examModeTitle: "Exam mode", examModeDesc: "Send a file with your instruction like the assistant, pick the level, then answer and get your grade.",
  examBack: "Back to assistant", examAttachFiles: "Source file", examChooseFile: "Choose PDF or image",
  examInstruction: "What should the exam cover?", examInstructionPh: "e.g. exam on the first lesson",
  examDifficulty: "Difficulty", examEasy: "Easy", examMedium: "Medium", examHard: "Hard", examDeadly: "Deadly",
  examCount: "Questions", examGenerate: "Generate exam", examPreparing: "Preparing your exam...",
  examReady: "Answer the questions, then submit to get your grade.", examCorrecting: "Correcting your answers...",
  examSubmit: "Submit answers", examSend: "Send", examNew: "New exam", examNeedFile: "Attach one PDF or image first.",
  examNeedOneFile: "Attach exactly one PDF or image for the exam.", examFileLimit: "Attach one PDF or image up to 20 MB.", examNeedInstruction: "Write what you want the exam to cover.", examNeedAuth: "Sign in to use the exam system.",
  examCountRange: "Choose between 10 and 60 questions.",
  examNoQuestions: "NEXORA could not build the exam from this file. Try again with a clearer file.",
  examHistory: "Exam history", examNoHistory: "Your exams will appear here.", examPending: "Not graded",
  examClearHistory: "Clear history", examClearHistoryConfirm: "Delete all saved exams? This cannot be undone.",
  examDelete: "Delete exam", examDeleteConfirm: "Delete this saved exam?", examHistoryDeleted: "Exam history deleted.", examSessionDeleted: "Exam deleted.",
  examLoading: "Loading exam...", examWelcome: "Attach one file, tell NEXORA what to cover, and it will build your exam only from that file. Your previous exams are saved in the history.",
  examGenerated: "I checked the file and prepared a mixed exam in the file's language. Answer the questions, then submit to get your grade.",
  examTypeMcq: "Choose", examTypeTrueFalse: "True / False", examTypeFill: "Fill in", examTypeEssay: "Essay",
  examAnswerPh: "Your answer", examEssayPh: "Write your answer", examAnswerKey: "Answer key", examFeedback: "Feedback",
  examPaperMeta: "{count} questions · {difficulty}", examAnswered: "Answered {current} of {total}",
  examConfirmSubmit: "Submit your answers and get your grade?", examScore: "Your grade",
  examCorrectCount: "{correct} out of {total} correct", examCorrect: "Correct", examWrong: "Wrong",
  examCorrectAnswer: "Correct answer", examYourAnswer: "Your answer", examNoAnswer: "No answer",
  examExplanation: "Explanation", examGeneratedFrom: "Generated from: {files}",
  removeFile: "Remove file", fileRemoved: "File removed."
});
Object.assign(copy.ar, {
  exam: "امتحان", examModeTitle: "نظام الامتحان", examModeDesc: "ابعت ملف مع تعليماتك زي المساعد بالظبط، واختار المستوى، وبعدين حل وخد درجتك.",
  examBack: "العودة للمساعد", examAttachFiles: "الملف المصدر", examChooseFile: "اختر PDF أو صورة",
  examInstruction: "الامتحان عن إيه؟", examInstructionPh: "مثال: امتحان على الدرس الاول",
  examDifficulty: "المستوى", examEasy: "سهل", examMedium: "متوسط", examHard: "صعب", examDeadly: "مميت",
  examCount: "الأسئلة", examGenerate: "اعمل الامتحان", examPreparing: "جاري تجهيز الامتحان...",
  examReady: "حل الأسئلة وبعدين ابعتها عشان أصححها وأديك درجتك.", examCorrecting: "جاري تصحيح إجاباتك...",
  examSubmit: "ابعت الإجابات", examSend: "ابعت", examNew: "امتحان جديد", examNeedFile: "ارفق ملف PDF أو صورة أولاً.",
  examNeedOneFile: "الامتحان يحتاج ملف واحد بالظبط PDF أو صورة.", examFileLimit: "ارفق ملف PDF أو صورة واحد حتى 20 ميجابايت.", examNeedInstruction: "اكتب اللي تريد الامتحان عنه.", examNeedAuth: "سجّل الدخول عشان تستخدم نظام الامتحان.",
  examCountRange: "اختار عدد أسئلة من 10 لحد 60.",
  examNoQuestions: "نكسورا ما قدرش يعمل الامتحان من الملف ده. جرّب ملف أوضح.",
  examHistory: "سجل الامتحانات", examNoHistory: "امتحاناتك هتظهر هنا.", examPending: "لسه متصححش",
  examClearHistory: "مسح السجل", examClearHistoryConfirm: "تمسح كل الامتحانات المحفوظة؟ مش هتقدر ترجع فيها.",
  examDelete: "حذف الامتحان", examDeleteConfirm: "تحذف الامتحان ده من السجل؟", examHistoryDeleted: "اتمسح سجل الامتحانات.", examSessionDeleted: "اتمسح الامتحان.",
  examLoading: "جاري تحميل الامتحان...", examWelcome: "ارفق ملف واحد وقول لنكسورا عايز امتحان عن إيه، وهيعمله منه بس. امتحاناتك القديمة محفوظة في السجل.",
  examGenerated: "فحصت الملف وجهزت لك امتحان متنوع بلغة الملف. حل الأسئلة وبعدين ابعتها عشان أصححها وأديك درجتك.",
  examTypeMcq: "اختر", examTypeTrueFalse: "صح وغلط", examTypeFill: "أكمل", examTypeEssay: "مقالي",
  examAnswerPh: "إجابتك", examEssayPh: "اكتب إجابتك", examAnswerKey: "إجابة النموذج", examFeedback: "ملاحظات التصحيح",
  examPaperMeta: "{count} سؤال · {difficulty}", examAnswered: "جاوبت {current} من {total}",
  examConfirmSubmit: "ابعت إجاباتك وتاخد درجتك؟", examScore: "درجتك",
  examCorrectCount: "{correct} من {total} إجابة صحيحة", examCorrect: "صح", examWrong: "غلط",
  examCorrectAnswer: "الإجابة الصحيحة", examYourAnswer: "إجابتك", examNoAnswer: "ما أجبتش",
  examExplanation: "الشرح", examGeneratedFrom: "اتولد من: {files}",
  removeFile: "إزالة الملف", fileRemoved: "اتشال الملف."
});

Object.assign(copy.en, {
  siteSettings: "Site settings", appearanceSettings: "Appearance & language",
  settingsAppearanceHint: "Switch the site theme and the interface language at any time.",
  language: "Language", settingsOpen: "Open", settingsAccount: "Account",
  settingsAccountHint: "Manage your profile or sign out of NEXORA.",
  logout: "Log out", settingsUpdated: "Settings updated.",
  deleteAccountTitle: "Delete account",
  deleteAccountHint: "This permanently removes your account, progress, chats and saved data. Your current password is required.",
  deleteAccountAction: "Delete my account", deleteAccountConfirm: "Delete your account and all its data? This cannot be undone.",
  deletePasswordRequired: "Enter your current password first.", deletingAccount: "Deleting your account...",
  accountDeleted: "Your account and all its data were deleted.",
  studentQrTitle: "My student QR", studentQrHint: "Share this QR code to open your public NEXORA profile. It never shows your email or private messages.",
  qrDownload: "Download QR image", qrCopy: "Copy link", qrCopied: "Link copied.", qrCopyFailed: "Could not copy the link. Select it and copy manually.",
  qrRegenerate: "Regenerate link", qrRevoke: "Revoke link",
  qrLoading: "Preparing your QR code...", qrReady: "Your QR code is ready.", qrUnavailable: "QR code is unavailable right now.",
  qrNeedsRegenerate: "Your older QR link cannot be restored automatically. Use the Regenerate link button to create a new one.",
  qrRegenerateConfirm: "Create a new QR link? The old QR code will stop working immediately.",
  qrRevokeConfirm: "Revoke this QR link? Anyone holding the old code will lose access immediately.",
  qrRevoked: "Public link revoked. Generate a new one from your profile.",
  groupPublicConsent: "Share this group's chat on my public QR profile",
  messagesPublic: "Public chat", messagesPrivate: "Private chat",
  publicProfile: "Public profile", publicTasks: "Tasks", publicCompleted: "Completed", publicPending: "Pending",
  publicBadges: "Badges", publicGroups: "Study groups", publicMessages: "Group messages",
  publicNoTasks: "No tasks to show yet.", publicNoBadges: "No badges yet.", publicNoGroups: "No study groups yet.",
  publicPrivateMessages: "Messages are private.", publicNoMessages: "No messages to show yet.",
  publicLoadError: "This public profile could not be loaded or the link was revoked."
});
Object.assign(copy.ar, {
  siteSettings: "إعدادات الموقع", appearanceSettings: "المظهر واللغة",
  settingsAppearanceHint: "غيّر مظهر الموقع ولغة الواجهة في أي وقت.",
  language: "اللغة", settingsOpen: "فتح", settingsAccount: "الحساب",
  settingsAccountHint: "اعمل إدارة لملفك أو سجّل خروجك من نكسورا.",
  logout: "تسجيل الخروج", settingsUpdated: "تم تحديث الإعدادات.",
  deleteAccountTitle: "مسح الحساب",
  deleteAccountHint: "ده بيشيل حسابك وتقدمك ومحادثاتك وكل بياناتك نهائياً. محتاج كلمة المرور الحالية.",
  deleteAccountAction: "امسح حسابي", deleteAccountConfirm: "تمسح حسابك وكل بياناته؟ مش هتقدر ترجع فيه.",
  deletePasswordRequired: "ادخل كلمة المرور الحالية أولاً.", deletingAccount: "جاري مسح حسابك...",
  accountDeleted: "اتمسح حسابك وكل بياناته.",
  studentQrTitle: "QR بتاعك", studentQrHint: "شارك الـ QR ده عشان يفتح بروفايلك العام في نكسورا. مش بيعرض إيميلك أو رسائلك الخاصة.",
  qrDownload: "نزّل صورة الـ QR", qrCopy: "انسخ الرابط", qrCopied: "اتنسخ الرابط.", qrCopyFailed: "مش قادرين ننسخ الرابط. اختاره واعمل copy بنفسك.",
  qrRegenerate: "اعمل رابط جديد", qrRevoke: "إلغاء الرابط",
  qrLoading: "جاري تجهيز الـ QR...", qrReady: "الـ QR جاهز.", qrUnavailable: "الـ QR مش متاح دلوقتي.",
  qrNeedsRegenerate: "الرابط القديم بتاعك مش ممكن استرجاعه تلقائياً. استخدم زر «اعمل رابط جديد» عشان تعمل واحد.",
  qrRegenerateConfirm: "تعمل رابط جديد؟ الـ QR القديم هيوقف فوراً.",
  qrRevokeConfirm: "تلغي الرابط ده؟ أي حد معه الـ QR القديم هيفقد الوصول فوراً.",
  qrRevoked: "اتلغى الرابط العام. اعمل واحد جديد من البروفايل.",
  groupPublicConsent: "شارك محادثات المجموعة في البروفايل العام بتاعي",
  messagesPublic: "محادثة عامة", messagesPrivate: "محادثة خاصة",
  publicProfile: "بروفايل عام", publicTasks: "المهام", publicCompleted: "المكتملة", publicPending: "المعلقة",
  publicBadges: "الأوسمة", publicGroups: "مجموعات الدراسة", publicMessages: "رسائل المجموعة",
  publicNoTasks: "مافيش مهام لسه.", publicNoBadges: "مافيش أوسمة لسه.", publicNoGroups: "مافيش مجموعات دراسة لسه.",
  publicPrivateMessages: "الرسائل خاصة.", publicNoMessages: "مافيش رسائل لسه.",
  publicLoadError: "مش قادرين نحمل البروفايل العام، أو الرابط اتلغى."
});

function createGuestUser() {
  return {
    accountId: "guest",
    displayName: "NEXORA",
    profile: { displayName: "NEXORA", age: "", country: "", educationLevel: "" },
    points: 0,
    badges: ["Guest learner"],
    streak: 1,
    goals: [],
    roadmap: [],
    assessments: {},
    accessibility: { fontScale: 1, highContrast: false, readingMode: false }
  };
}

let state = {
  user: createGuestUser(),
  lang: localStorage.getItem("nexora_lang") || "en",
  accountId: null,
  displayName: "",
  authToken: null,
  authenticated: false,
  isAdmin: false,
  recoveryEmail: ""
};
let publicQrToken = "";
let publicQrUrl = "";
function publicQrStorageKey() {
  return `nexora_public_qr_${state.accountId || "guest"}`;
}
let saveAccountTimer = null;
let authMode = "login";
const VIEWS = ["select", "future", "school", "hub", "inclusive", "assistant", "voice", "admin"];
let assistantChats = [];
let activeAssistantChatId = null;
let assistantBusy = false;
let futureChats = [];
let futureChatBusy = false;
let examMode = false;
let examBusy = false;
let examSession = null;
let examAnswers = {};
let examResult = null;
let examHistory = [];
let voiceConversations = [];
let activeVoiceConversationId = null;
let voiceSocket = null;
let voiceAudioContext = null;
let voiceInputContext = null;
let voiceInputStream = null;
let voiceInputSource = null;
let voiceInputProcessor = null;
let voiceOutputSources = [];
let voiceNextAudioTime = 0;
let voiceSessionMessages = [];
let voiceSessionStartedAt = null;
let voiceSetupComplete = false;
let voiceConnecting = false;
let voiceMuted = false;
let voiceConnectionTimeout = null;
let voiceLastNavigationText = "";
let voiceNavigationPending = false;
let voicePendingFiles = [];
let voicePendingLogout = false;
let voicePendingConfirm = null;
let voicePreparedStream = null;
const TTS_MAX_CHARS = 800;
let ttsAudio = null;
let ttsAudioContext = null;
let ttsPlaybackToken = 0;
let ttsAutoReadTimer = null;
const HUB_VOICE_LIMIT_MS = 90000;
const HUB_VOICE_MAX_BYTES = 1500000;
let hubChatReply = null;
let hubVoiceRecorder = null;
let hubVoiceStream = null;
let hubVoiceChunks = [];
let hubVoiceTimer = null;
let hubVoiceStartedAt = 0;
let hubVoiceGroupId = null;
let hubVoicePending = null;
let ttsLastAutoText = "";
let ttsLastAutoAt = 0;
// Fixed text so the server can cache the greeting audio and play it instantly.
const welcomeMessages = {
  ar: ["استمر، كل يوم خطوة لقدام."],
  en: ["Keep going — every lesson counts."]
};

function t(key) {
  return copy[state.lang][key] || copy.en[key] || key;
}

function tf(key, values = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

function dayLabel(day) {
  return t(day.toLowerCase());
}

function priorityLabel(priority) {
  return t(priority.toLowerCase());
}

function knownBadgeLabel(badge) {
  const legacy = { "New Member": "newMember", "Group Starter": "groupStarter", "Team Player": "teamPlayer", "First Post": "firstPost", "Helpful Answer": "helpfulAnswer", "Best Answer": "bestAnswerBadge", "Note Sharer": "noteSharer", "Resource Curator": "resourceCurator", "Community Leader": "communityLeader" };
  return t(legacy[badge] || badge);
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  $("#langToggle").textContent = state.lang === "ar" ? "English" : "العربية";
  $("#authLanguageToggle").textContent = state.lang === "ar" ? "English" : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629";
  $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
  $$("[data-i18n-placeholder]").forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
  $$("[data-i18n-title]").forEach((node) => { node.title = t(node.dataset.i18nTitle); });
  $$("[data-i18n-aria-label]").forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel)); });
  localStorage.setItem("nexora_lang", state.lang);
  if (typeof renderVoice === "function") renderVoice();
  if ($("#assistantFiles") && $("#assistantFileNames")) renderFileChips($("#assistantFiles"), $("#assistantFileNames"));
  if ($("#examFiles") && $("#examFileNames")) renderFileChips($("#examFiles"), $("#examFileNames"));
  if (typeof renderExam === "function") renderExam();
  if (state.authenticated && !$("#profilePage").classList.contains("hidden")) refreshPasskeys();
  updateAuthMode();
}

function applyTheme() {
  const theme = localStorage.getItem("nexora_theme") || "dark";
  document.body.classList.toggle("light", theme === "light");
  const dark = theme === "dark";
  $("#themeToggleIcon").src = dark ? themeIcons.moon : themeIcons.sun;
  $("#themeToggle").title = dark ? "Switch to light mode" : "Switch to dark mode";
  $("#themeToggle").setAttribute("aria-label", $("#themeToggle").title);
}

function accountPayload() {
  return { user: state.user, sis, hub, inc };
}

async function parseApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    let message = body.message || `API request failed with status ${response.status}.`;
    if (!isJson) {
      const preview = body.trim().slice(0, 120) || response.statusText || "No response body";
      message = `API returned ${response.status} ${response.statusText || ""} as ${contentType || "unknown content type"}: ${preview}`;
    }
    const error = new Error(message);
    error.status = response.status;
    error.code = isJson ? body.code : undefined;
    throw error;
  }

  if (!isJson) {
    const preview = body.trim().slice(0, 120) || "empty response";
    throw new Error(`API returned ${contentType || "unknown content type"} instead of JSON: ${preview}`);
  }

  return body;
}

async function apiRequest(url, options) {
  const response = await fetch(url, options);
  return parseApiResponse(response);
}

const TTS_BROWSER_CACHE = "nexora-tts-v3";
function ttsCacheRequest(text) {
  return new Request(`/tts-cache/${encodeURIComponent(text)}`);
}
async function getBrowserTts(text) {
  if (!window.caches) return null;
  try {
    const cache = await caches.open(TTS_BROWSER_CACHE);
    return await cache.match(ttsCacheRequest(text));
  } catch { return null; }
}
async function cacheBrowserTts(text, blob) {
  if (!window.caches) return;
  try {
    const cache = await caches.open(TTS_BROWSER_CACHE);
    await cache.put(ttsCacheRequest(text), new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
  } catch { /* browser cache is best-effort */ }
}

function ensureTtsAudioContext() {
  if (!ttsAudioContext || ttsAudioContext.state === "closed") ttsAudioContext = new AudioContext();
  if (ttsAudioContext.state !== "running") return ttsAudioContext.resume().catch(() => {});
  return Promise.resolve();
}

function stopTtsAudio() {
  ttsPlaybackToken += 1;
  if (!ttsAudio) return;
  ttsAudio.pause();
  ttsAudio.removeAttribute("src");
  ttsAudio.load();
  ttsAudio = null;
}

async function playTtsAudioBlob(blob, token) {
  if (token !== ttsPlaybackToken) return false;
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  ttsAudio = audio;
  try {
    await new Promise((resolve, reject) => {
      let finished = false;
      let fallbackTimer;
      const finish = (error) => {
        if (finished) return;
        finished = true;
        clearTimeout(fallbackTimer);
        if (error) reject(error);
        else resolve();
      };
      audio.addEventListener("ended", () => finish(), { once: true });
      audio.addEventListener("error", () => finish(new Error(t("ttsError"))), { once: true });
      // Some browsers keep a media element alive after the stream ends. Resolve
      // on a fallback timer too so the UI can never hang waiting for "ended".
      fallbackTimer = setTimeout(() => finish(), 45_000);
      audio.play().catch(finish);
    });
    return token === ttsPlaybackToken;
  } finally {
    if (ttsAudio === audio) ttsAudio = null;
    URL.revokeObjectURL(url);
  }
}

async function speakText(text, notifyErrors = false) {
  const clean = String(text || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TTS_MAX_CHARS);
  if (!clean || !state.authenticated) return false;
  stopTtsAudio();
  const token = ttsPlaybackToken;
  try {
    const browserCached = await getBrowserTts(clean);
    if (browserCached && token === ttsPlaybackToken) {
      return await playTtsAudioBlob(await browserCached.blob(), token);
    }
    const controller = new AbortController();
    // Covers the request and the body read. Playback has its own fallback timer.
    const timeout = setTimeout(() => controller.abort(), 40_000);
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
        body: JSON.stringify({ text: clean }),
        signal: controller.signal
      });
      if (response.headers.get("x-tts-unavailable") === "1") return false;
      if (!response.ok) {
        let message = t("ttsError");
        try {
          const data = await response.json();
          if (data.message) message = data.message;
        } catch { /* keep the localized fallback */ }
        throw new Error(message);
      }
      // Cache the exact blob we are about to play — no duplicate request and
      // no token race that could leave the browser cache empty.
      const blob = await response.blob();
      void cacheBrowserTts(clean, blob);
      return await playTtsAudioBlob(blob, token);
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    if (notifyErrors) hubToast(error.message || t("ttsError"));
    // Auto-read is best-effort; stay quiet when the voice service is offline.
    return false;
  }
}

function playWelcomeSpeech(displayName) {
  if (!state.authenticated) return;
  const name = String(displayName || state.displayName || state.user?.profile?.displayName || "")
    .trim().slice(0, 60) || (state.lang === "ar" ? "طالب" : "Student");
  const messages = welcomeMessages[state.lang] || welcomeMessages.en;
  const motivation = messages[Math.floor(Math.random() * messages.length)];
  const text = state.lang === "ar"
    ? `أهلاً بيك يا ${name}، نورت نكسورا. ${motivation}`
    : `Welcome to NEXORA, ${name}. ${motivation}`;
  // Start the request immediately — no artificial delay after sign-in.
  void speakText(text);
}

function readSelectionAloud() {
  if (!state.authenticated) return;
  const selection = window.getSelection();
  const text = selection?.toString().trim() || "";
  if (!text || selection.isCollapsed) return;

  const range = selection.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  if (element?.closest("#authScreen")) return;
  const field = element?.closest("input, textarea, select, [contenteditable='true']");
  if (field && String(field.type || "").toLowerCase() === "password") return;

  // Never cut the sign-in greeting short if the user happens to drag-select
  // something while it is playing.
  if (ttsAudio && !ttsAudio.paused && !ttsAudio.ended) return;
  const clean = text.replace(/\s+/g, " ").trim();
  const now = Date.now();
  if (clean === ttsLastAutoText && now - ttsLastAutoAt < 2000) return;
  ttsLastAutoText = clean;
  ttsLastAutoAt = now;
  void speakText(clean);
}

function scheduleSelectionRead() {
  clearTimeout(ttsAutoReadTimer);
  // Let the drag/double-click finish before reading the final selection.
  ttsAutoReadTimer = setTimeout(readSelectionAloud, 180);
}

function saveAccountNow() {
  if (!state.authenticated || !state.accountId) return Promise.resolve();
  return apiRequest(`/api/accounts/${encodeURIComponent(state.accountId)}/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
    body: JSON.stringify(accountPayload())
  }).catch((error) => {
    console.error(error);
    try {
      localStorage.setItem("nexora_pending_account_save", JSON.stringify(accountPayload()));
    } catch (quotaError) {
      console.warn("Could not queue account save locally:", quotaError.message);
    }
  });
}

function saveAccount() {
  if (!state.authenticated) return;
  clearTimeout(saveAccountTimer);
  saveAccountTimer = setTimeout(saveAccountNow, 250);
}

function applyAccountData(data) {
  state.user = { ...createGuestUser(), ...(data.user || {}) };
  state.user.profile = { ...createGuestUser().profile, ...(state.user.profile || {}) };
  state.user.badges = Array.isArray(state.user.badges) ? state.user.badges : [];
  sis = { ...sisDefault, ...(data.sis || {}) };
  hub = normalizeHub({ ...hubDefault, ...(data.hub || {}) });
  if (data.inc) inc = { ...incDefault, ...data.inc };
  inc.darkMode = true;
  inc.readingMode = false;
  inc.highContrast = false;
  inc.colorTheme = "default";
  localStorage.setItem("nexora_theme", "dark");
  if (localStorage.getItem("nexora_dark_theme_restored_v2") === "pending") {
    inc.darkMode = true;
    inc.readingMode = false;
    inc.highContrast = false;
    inc.colorTheme = "default";
    localStorage.setItem("nexora_theme", "dark");
    localStorage.setItem("nexora_dark_theme_restored_v2", "done");
    saveInclusive();
  }
}

const AUTH_FLIP_MODES = ["login", "register", "forgot-request", "forgot-reset"];
const NEW_PASSWORD_PATTERN = "[\\p{L}\\p{N}]{4,}";

function authModeUsesBackFace(mode = authMode) {
  return mode === "register" || mode === "forgot-request" || mode === "forgot-reset";
}

function updateAuthMode() {
  const register = authMode === "register";
  const forgotRequest = authMode === "forgot-request";
  const forgotReset = authMode === "forgot-reset";
  const identity = $("#authIdentity");
  const email = $("#authForm").elements.email;
  const password = $("#authForm").elements.password;
  const code = $("#authForm").elements.code;
  $("#authKicker").textContent = register ? t("authRegisterKicker") : (forgotReset ? t("passwordReset") : (forgotRequest ? t("passwordRecovery") : t("authLoginKicker")));
  $("#authTitle").textContent = register ? t("authRegisterTitle") : (forgotReset ? t("newPasswordTitle") : (forgotRequest ? t("resetPasswordTitle") : t("authLoginTitle")));
  $("#authDescription").textContent = register ? t("authRegisterDescription") : (forgotReset ? t("resetDescription") : (forgotRequest ? t("recoveryDescription") : t("authLoginDescription")));
  $("#authSubmit").textContent = register ? t("authRegisterSubmit") : (forgotReset ? t("changePassword") : (forgotRequest ? t("sendOtp") : t("authLoginSubmit")));
  $("#authModePrompt").textContent = register ? t("authHaveAccount") : t("needAccount");
  $("#authModeToggle").textContent = register ? t("authLoginLink") : t("authCreateLink");
  $("#authIdentityLabel").textContent = register ? t("authNameLabel") : t("accountId");
  identity.name = register ? "displayName" : "accountId";
  identity.placeholder = register ? t("authNamePlaceholder") : (state.lang === "ar" ? "مثال: ahmed-1234" : "Example: ahmed-1234");
  identity.autocomplete = register ? "name" : "username";
  email.closest("label").classList.toggle("hidden", !(register || forgotRequest));
  email.required = register || forgotRequest;
  password.closest("label").classList.toggle("hidden", forgotRequest);
  password.required = !forgotRequest;
  password.autocomplete = register || forgotReset ? "new-password" : "current-password";
  password.minLength = 4;
  if (register || forgotReset) {
    password.setAttribute("pattern", NEW_PASSWORD_PATTERN);
    password.title = t("passwordLettersDigits");
  } else {
    password.removeAttribute("pattern");
    password.removeAttribute("title");
  }
  $("#authFaceIdButton").classList.toggle("hidden", register || forgotRequest || forgotReset);
  $("#authPasswordLabel").textContent = forgotReset ? t("newPassword") : t("authPasswordLabel");
  code.closest("label").classList.toggle("hidden", !forgotReset);
  code.required = forgotReset;
  $("#authForgotToggle").classList.toggle("hidden", register || forgotReset);
  $("#authForgotToggle").textContent = forgotRequest ? t("backToSignIn") : t("forgotPassword");
  $("#authModeToggle").closest("p").classList.toggle("hidden", forgotRequest || forgotReset);
}

function localizedResetMessage(message) {
  const map = {
    "A six-digit code was sent to your Gmail address.": "otpSent",
    "Password changed. You can sign in now.": "passwordChanged"
  };
  return map[message] ? t(map[message]) : message;
}

function showAuth(message = "") {
  cancelAuthFlip();
  $("#authScreen").classList.remove("hidden");
  $("#accountProfileButton").classList.add("hidden");
  $("#settingsNavButton").classList.add("hidden");
  $("#settingsAccountCard").classList.add("hidden");
  $("#settingsPage").classList.add("hidden");
  $("#profilePage").classList.add("hidden");
  $("#authMessage").textContent = message;
  $("#authMessage").classList.toggle("error", Boolean(message));
  updateAuthMode();
  syncAuthCardFace();
}

function hideAuth() {
  cancelAuthFlip();
  $("#authScreen").classList.add("hidden");
  $("#accountProfileButton").classList.remove("hidden");
  $("#settingsNavButton").classList.remove("hidden");
  $("#settingsAccountCard").classList.remove("hidden");
}

async function completeSignIn(result) {
  state.accountId = result.accountId;
  state.displayName = result.displayName || "";
  state.authToken = result.token;
  state.authenticated = true;
  state.isAdmin = Boolean(result.isAdmin);
  state.recoveryEmail = result.recoveryEmail || "";
  localStorage.setItem("nexora_last_account", result.accountId);
  publicQrToken = result.publicToken || localStorage.getItem(publicQrStorageKey()) || "";
  if (publicQrToken) localStorage.setItem(publicQrStorageKey(), publicQrToken);
  applyAccountData(result.data || {});
  sendAccountHeartbeat();
  // Show the platform and start the greeting immediately; heavy data loads
  // run in the background so the voice is not delayed by network requests.
  hideAuth();
  renderUser();
  window.dispatchEvent(new CustomEvent("nexora:account", {
    detail: {
      accountId: state.accountId,
      displayName: state.displayName || state.user?.profile?.displayName || "",
      token: state.authToken
    }
  }));
  if (location.hash === "#platform" || location.hash.startsWith("#platform/")) handlePlatformHash();
  else location.hash = "platform";
  playWelcomeSpeech(state.displayName);
  await Promise.all([
    loadSharedHub().catch(console.error),
    loadAssistantChats().catch(console.error),
    loadFutureChats().catch(console.error),
    loadVoiceConversations().catch(console.error)
  ]);
}

const AUTH_FLIP_TIMING = {
  hugLead: 220,
  rotation: 700,
  release: 360
};

const authFlipState = {
  animating: false,
  timers: [],
  token: 0,
  firstHalf: null
};

function authFaceForMode(mode = authMode) {
  return authModeUsesBackFace(mode) ? "back" : "front";
}

function setAuthCardFace(faceName) {
  const form = $("#authForm");
  const front = $("#authFaceFront");
  const back = $("#authFaceBack");
  if (!form || !front || !back) return;
  const target = faceName === "back" ? back : front;
  const targetSurface = target.querySelector(".auth-card-surface");
  if (targetSurface && form.parentElement !== targetSurface) targetSurface.appendChild(form);
  front.classList.toggle("is-active", faceName === "front");
  back.classList.toggle("is-active", faceName === "back");
  front.setAttribute("aria-hidden", String(faceName !== "front"));
  back.setAttribute("aria-hidden", String(faceName !== "back"));
}

function measureAuthModeHeight(mode) {
  const stage = $("#authStage");
  if (!stage) return 0;
  const previousMode = authMode;
  const previousHeight = stage.style.height;
  stage.style.height = "";
  authMode = mode;
  updateAuthMode();
  const height = stage.getBoundingClientRect().height;
  authMode = previousMode;
  updateAuthMode();
  stage.style.height = previousHeight;
  return height;
}

function clearAuthFlipTimers() {
  authFlipState.timers.forEach((timer) => clearTimeout(timer));
  authFlipState.timers = [];
}

function scheduleAuthFlipStep(callback, delay) {
  const timer = setTimeout(callback, delay);
  authFlipState.timers.push(timer);
  return timer;
}

function syncAuthCardFace() {
  const card = $("#authFlipCard");
  if (!card) return;
  card.classList.remove("is-turning");
  card.classList.toggle("is-register", authModeUsesBackFace());
  setAuthCardFace(authFaceForMode());
}

function cancelAuthFlip() {
  authFlipState.token += 1;
  if (authFlipState.firstHalf) {
    authFlipState.firstHalf.card.removeEventListener("transitionend", authFlipState.firstHalf.handler);
    authFlipState.firstHalf = null;
  }
  clearAuthFlipTimers();
  authFlipState.animating = false;
  const stage = $("#authStage");
  const card = $("#authFlipCard");
  const scene = $("#authFlipScene");
  stage?.classList.remove("bear-hugging", "bear-turning", "bear-flipping", "is-resizing");
  scene?.classList.remove("is-flipping");
  card?.classList.remove("is-flipping");
  if (stage) stage.style.removeProperty("height");
  if (card) {
    card.style.removeProperty("height");
    card.style.transition = "none";
    card.classList.remove("is-turning");
    card.classList.toggle("is-register", authModeUsesBackFace());
    void card.offsetWidth;
    card.style.removeProperty("transition");
  }
  syncAuthCardFace();
  $("#authModeToggle")?.removeAttribute("aria-busy");
}

function flipAuthMode(nextMode, options = {}) {
  if (authFlipState.animating) return;
  const stage = $("#authStage");
  const card = $("#authFlipCard");
  const scene = $("#authFlipScene");
  const applyFlipMessage = () => {
    const node = $("#authMessage");
    if (Object.prototype.hasOwnProperty.call(options, "message")) {
      node.textContent = options.message;
      node.classList.toggle("error", Boolean(options.error));
    } else {
      node.textContent = "";
      node.classList.remove("error");
    }
  };
  if (!stage || !card || !scene || !AUTH_FLIP_MODES.includes(authMode) || !AUTH_FLIP_MODES.includes(nextMode)) {
    authMode = nextMode;
    if (options.resetForm) $("#authForm").reset();
    updateAuthMode();
    syncAuthCardFace();
    applyFlipMessage();
    return;
  }

  const startHeight = stage.getBoundingClientRect().height;
  const targetHeight = measureAuthModeHeight(nextMode);
  stage.style.height = `${startHeight}px`;
  card.style.height = `${startHeight}px`;
  stage.classList.add("is-resizing");

  const flipToken = ++authFlipState.token;
  let swapped = false;
  const finishFlip = () => {
    stage.classList.remove("bear-flipping");
    card.classList.remove("is-flipping");
    scene.classList.remove("is-flipping");
    authFlipState.animating = false;
    $("#authModeToggle").removeAttribute("aria-busy");
  };
  const swapAuthFace = () => {
    if (swapped || flipToken !== authFlipState.token) return;
    swapped = true;
    if (authFlipState.firstHalf) {
      authFlipState.firstHalf.card.removeEventListener("transitionend", authFlipState.firstHalf.handler);
      authFlipState.firstHalf = null;
    }
    authMode = nextMode;
    if (options.resetForm) $("#authForm").reset();
    applyFlipMessage();
    updateAuthMode();
    setAuthCardFace(authFaceForMode(nextMode));
    card.classList.remove("is-turning");
    card.classList.toggle("is-register", authModeUsesBackFace(nextMode));
    stage.style.height = `${targetHeight}px`;
    card.style.height = `${targetHeight}px`;
    scheduleAuthFlipStep(() => {
      stage.classList.remove("bear-turning", "bear-hugging", "is-resizing");
      stage.style.removeProperty("height");
      card.style.removeProperty("height");
    }, AUTH_FLIP_TIMING.rotation / 2);
    scheduleAuthFlipStep(finishFlip, AUTH_FLIP_TIMING.rotation / 2 + AUTH_FLIP_TIMING.release);
  };
  const onFirstHalf = (event) => {
    if (event.target !== card || event.propertyName !== "transform") return;
    swapAuthFace();
  };

  authFlipState.animating = true;
  scene.classList.add("is-flipping");
  card.classList.add("is-flipping");
  stage.classList.add("bear-flipping", "bear-hugging");
  stage.classList.remove("bear-turning");
  $("#authModeToggle").setAttribute("aria-busy", "true");

  scheduleAuthFlipStep(() => {
    stage.classList.add("bear-turning");
    card.classList.remove("is-register");
    card.classList.add("is-turning");
    authFlipState.firstHalf = { card, handler: onFirstHalf };
    card.addEventListener("transitionend", onFirstHalf);
  }, AUTH_FLIP_TIMING.hugLead);

  scheduleAuthFlipStep(swapAuthFace, AUTH_FLIP_TIMING.hugLead + AUTH_FLIP_TIMING.rotation + 100);
}

const bearState = {
  usernameFocused: false,
  usernameTyping: false,
  passwordFocused: false,
  loginHover: false,
  loginError: false,
  wink: false,
  verifying: false,
  success: false
};
let bearErrorTimer = null;
let bearWinkTimer = null;
let bearWinkResetTimer = null;
let bearSuccessTimer = null;
let bearGazeFrame = 0;

const authPassword = () => $("#authForm").elements.password;

function isPasswordVisible() {
  return authPassword().type === "text";
}

function isBearCovering() {
  return bearState.passwordFocused && !isPasswordVisible() && !bearState.loginError;
}

function setBearGaze(x = 0, y = 0) {
  const bear = $("#authBear");
  if (!bear) return;
  bear.style.setProperty("--gaze-x", `${x.toFixed(2)}px`);
  bear.style.setProperty("--gaze-y", `${y.toFixed(2)}px`);
}

function lookBearAt(x, y) {
  const bear = $("#authBear");
  if (!bear || !bearState.usernameFocused || isBearCovering() || bearState.loginError) return;
  const rect = bear.getBoundingClientRect();
  if (!rect.width) return;
  const eyeX = rect.left + rect.width * 0.5;
  const eyeY = rect.top + rect.height * (60 / 760);
  const dx = x - eyeX;
  const dy = y - eyeY;
  const distance = Math.hypot(dx, dy) || 1;
  const strength = Math.min(1, distance / 280);
  setBearGaze((dx / distance) * 5.5 * strength, (dy / distance) * 4.5 * strength);
}

function lookBearAtElement(element) {
  if (!element) return;
  const rect = element.getBoundingClientRect();
  lookBearAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function canBearWink() {
  return bearState.usernameFocused && !bearState.passwordFocused && !bearState.loginError && !isBearCovering();
}

function clearBearWink() {
  clearTimeout(bearWinkTimer);
  clearTimeout(bearWinkResetTimer);
  bearState.wink = false;
}

function triggerBearWink() {
  if (!canBearWink()) return;
  bearState.wink = true;
  renderBear();
  clearTimeout(bearWinkResetTimer);
  bearWinkResetTimer = setTimeout(() => {
    bearState.wink = false;
    renderBear();
    scheduleBearWink();
  }, 650);
}

function scheduleBearWink(delay = 5000 + Math.random() * 4500) {
  clearTimeout(bearWinkTimer);
  bearState.wink = false;
  if (!canBearWink()) return;
  bearWinkTimer = setTimeout(triggerBearWink, delay);
}

function renderBear() {
  const stage = $("#authStage");
  const bear = $("#authBear");
  if (!stage || !bear) return;
  const verifying = bearState.verifying;
  const success = bearState.success;
  const covering = isBearCovering() && !verifying && !success;
  const sad = bearState.loginError && !verifying && !success;
  const visible = isPasswordVisible();
  const happy = !sad && !covering && !verifying && (success || bearState.loginHover || bearState.usernameTyping || bearState.wink || (bearState.passwordFocused && visible));
  const focused = !sad && !covering && !verifying && !success && (bearState.usernameFocused || bearState.usernameTyping);
  stage.classList.toggle("bear-verifying", verifying);
  stage.classList.toggle("bear-success", success);
  stage.classList.toggle("bear-covering", covering);
  stage.classList.toggle("bear-sad", sad);
  stage.classList.toggle("bear-happy", happy);
  stage.classList.toggle("bear-focused", focused);
  stage.classList.toggle("bear-wink", bearState.wink && (bearState.usernameFocused || success) && !bearState.passwordFocused && !sad && !covering && !verifying);
  bear.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  bear.title = bear.getAttribute("aria-label");
  bear.setAttribute("aria-pressed", String(visible));
}

function showBearVerifying() {
  clearTimeout(bearErrorTimer);
  clearBearWink();
  bearState.loginError = false;
  bearState.success = false;
  bearState.verifying = true;
  setBearGaze(0, 0);
  renderBear();
}

function showBearSuccess() {
  clearTimeout(bearErrorTimer);
  clearTimeout(bearSuccessTimer);
  clearBearWink();
  bearState.verifying = false;
  bearState.loginError = false;
  bearState.success = true;
  bearState.wink = true;
  setBearGaze(0, 0);
  renderBear();
  bearSuccessTimer = setTimeout(() => {
    bearState.success = false;
    bearState.wink = false;
    renderBear();
  }, 1800);
}

function showBearError() {
  clearTimeout(bearErrorTimer);
  clearTimeout(bearSuccessTimer);
  clearBearWink();
  bearState.verifying = false;
  bearState.success = false;
  bearState.loginError = true;
  setBearGaze(0, 3);
  renderBear();
  bearErrorTimer = setTimeout(() => {
    bearState.loginError = false;
    if (bearState.usernameFocused) lookBearAtElement($("#authIdentity"));
    else setBearGaze(0, 0);
    renderBear();
    if (bearState.usernameFocused) scheduleBearWink(1400);
  }, 2400);
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

const faceIdState = { busy: false };

function authStatus(message, isError = false) {
  const node = $("#authMessage");
  node.textContent = message;
  node.classList.toggle("error", Boolean(isError));
}

function passkeyStatus(message, isError = false) {
  const node = $("#passkeyMessage");
  node.textContent = message;
  node.classList.toggle("error", Boolean(isError));
}

function faceErrorText(error, fallbackKey) {
  const messages = {
    FACE_NOT_ENROLLED: "faceScanEmpty",
    FACE_MISMATCH: "faceScanFailed",
    INVALID_FACE_SCAN: "faceScanNameFirst",
    INVALID_FACE_TEMPLATE: "faceScanClear",
    FRESH_AUTH_REQUIRED: "faceScanPassword",
    FACE_SECRET_MISSING: "faceScanSaveFailed",
    FACE_PROFILE_UNAVAILABLE: "faceScanSaveFailed"
  };
  return messages[error?.code] ? t(messages[error.code]) : (error?.message || t(fallbackKey));
}

const FACE_SCAN_GRID = 16; // 16 x 15 = 240 bits, exactly what the server stores
const FACE_SCAN_FRAMES = 7;
const faceScanState = { cancelled: false };

function ensureFaceScanDialog() {
  let dialog = $("#faceScanDialog");
  if (dialog) return dialog;
  dialog = document.createElement("div");
  dialog.id = "faceScanDialog";
  dialog.className = "face-scan-modal";
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-hidden", "true");
  dialog.innerHTML = [
    '<div class="face-scan-panel">',
    `<h3 class="face-scan-heading">${escapeHtml(t("faceScanCameraTitle"))}</h3>`,
    '<div class="face-scan-frame">',
    '<video id="faceScanVideo" autoplay muted playsinline></video>',
    '<div class="face-scan-guide" aria-hidden="true"><span></span></div>',
    '</div>',
    `<p id="faceScanStatus" role="status">${escapeHtml(t("faceScanPrivacy"))}</p>`,
    `<button class="ghost-button face-scan-cancel" id="faceScanCancel" type="button">${escapeHtml(t("faceScanCancel"))}</button>`,
    '</div>'
  ].join("");
  document.body.append(dialog);
  const close = () => {
    faceScanState.cancelled = true;
    dialog.classList.remove("is-open");
    dialog.setAttribute("aria-hidden", "true");
  };
  dialog.querySelector("#faceScanCancel").addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.classList.contains("is-open")) close();
  });
  return dialog;
}

function faceRegion(video) {
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (!width || !height) return null;
  // Always crop the region shown by the visible guide. This keeps enrollment and
  // sign-in identical in every browser, even when FaceDetector reports a box in
  // different coordinates (CSS pixels vs camera pixels).
  return { x: width * 0.28, y: height * 0.08, width: width * 0.44, height: height * 0.8 };
}

// Illumination-invariant descriptor: grayscale -> contrast stretch -> histogram
// equalisation -> centre/surround response. Smooth shading and camera exposure
// disappear, so the same face produces the same bits in bright or dim light.
function faceBits(video, box) {
  const grid = FACE_SCAN_GRID;
  const canvas = document.createElement("canvas");
  canvas.width = grid;
  canvas.height = grid;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(video, box.x, box.y, box.width, box.height, 0, 0, grid, grid);
  const pixels = context.getImageData(0, 0, grid, grid).data;

  const gray = new Float32Array(grid * grid);
  for (let index = 0; index < gray.length; index += 1) {
    const offset = index * 4;
    gray[index] = pixels[offset] * 0.299 + pixels[offset + 1] * 0.587 + pixels[offset + 2] * 0.114;
  }
  let mean = 0;
  for (const value of gray) mean += value;
  mean /= gray.length;
  let variance = 0;
  for (const value of gray) variance += (value - mean) ** 2;
  variance /= gray.length;
  if (Math.sqrt(variance) < 5) return null; // no real detail: wait for the camera to adjust

  const histogram = new Uint32Array(256);
  for (const value of gray) histogram[Math.max(0, Math.min(255, Math.round(value)))] += 1;
  const cdf = new Float32Array(256);
  let running = 0;
  for (let bin = 0; bin < 256; bin += 1) {
    running += histogram[bin];
    cdf[bin] = running;
  }
  const low = Math.floor(gray.length * 0.02);
  const high = Math.ceil(gray.length * 0.98);
  let lowBin = 0;
  let highBin = 255;
  while (lowBin < 255 && cdf[lowBin] < low) lowBin += 1;
  while (highBin > 0 && cdf[highBin - 1] > high) highBin -= 1;
  const span = Math.max(1, cdf[highBin] - cdf[lowBin]);
  const equalized = new Float32Array(gray.length);
  for (let index = 0; index < gray.length; index += 1) {
    const bin = Math.max(0, Math.min(255, Math.round(gray[index])));
    equalized[index] = Math.max(0, Math.min(1, (cdf[bin] - cdf[lowBin]) / span));
  }

  const radius = 2;
  const response = new Float32Array(equalized.length);
  for (let y = 0; y < grid; y += 1) for (let x = 0; x < grid; x += 1) {
    const index = y * grid + x;
    const up = equalized[Math.max(0, y - radius) * grid + x];
    const down = equalized[Math.min(grid - 1, y + radius) * grid + x];
    const left = equalized[y * grid + Math.max(0, x - radius)];
    const right = equalized[y * grid + Math.min(grid - 1, x + radius)];
    response[index] = equalized[index] - (up + down + left + right) / 4;
  }
  let equalizedMean = 0;
  for (const value of equalized) equalizedMean += value;
  equalizedMean /= equalized.length;

  const bits = [];
  for (let y = 0; y < grid; y += 1) for (let x = 0; x < grid - 1; x += 1) {
    const index = y * grid + x;
    const centerSurround = response[index];
    bits.push(Math.abs(centerSurround) < 0.02 ? (equalized[index] > equalizedMean ? 1 : 0) : (centerSurround > 0 ? 1 : 0));
  }
  return bits;
}

// Kept so faces enrolled with the previous algorithm still sign in after this update.
function legacyFaceHash(video) {
  const canvas = document.createElement("canvas");
  canvas.width = 17;
  canvas.height = 16;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const box = { x: video.videoWidth * 0.2, y: video.videoHeight * 0.12, width: video.videoWidth * 0.6, height: video.videoHeight * 0.76 };
  const inset = Math.min(box.width, box.height) * 0.1;
  context.drawImage(video, box.x - inset, box.y - inset, box.width + inset * 2, box.height + inset * 2, 0, 0, 17, 16);
  const pixels = context.getImageData(0, 0, 17, 16).data;
  const bits = [];
  for (let y = 0; y < 16; y += 1) for (let x = 0; x < 15; x += 1) {
    const left = pixels[(y * 17 + x) * 4] * 0.299 + pixels[(y * 17 + x) * 4 + 1] * 0.587 + pixels[(y * 17 + x) * 4 + 2] * 0.114;
    const right = pixels[(y * 17 + x + 1) * 4] * 0.299 + pixels[(y * 17 + x + 1) * 4 + 1] * 0.587 + pixels[(y * 17 + x + 1) * 4 + 2] * 0.114;
    bits.push(left > right ? 1 : 0);
  }
  return bits;
}

async function captureFaceTemplate() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error(t("faceScanUnsupported"));
  if (window.isSecureContext === false) throw new Error(t("faceScanSecureContext"));
  const dialog = ensureFaceScanDialog();
  const video = dialog.querySelector("#faceScanVideo");
  const status = dialog.querySelector("#faceScanStatus");
  faceScanState.cancelled = false;
  status.textContent = t("faceScanPosition");
  dialog.classList.add("is-open");
  dialog.setAttribute("aria-hidden", "false");
  let stream = null;
  try {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    } catch {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }
    video.srcObject = stream;
    await video.play();
    const samples = [];
    const legacySamples = [];
    const deadline = Date.now() + 20000;
    let lowLight = false;
    while (samples.length < FACE_SCAN_FRAMES && Date.now() < deadline) {
      if (faceScanState.cancelled) throw new Error(t("faceIdCancelled"));
      const region = faceRegion(video);
      if (!region) {
        status.textContent = t("faceScanStarting");
        await new Promise((resolve) => setTimeout(resolve, 220));
        continue;
      }
      const bits = faceBits(video, region);
      if (!bits) {
        lowLight = true;
        dialog.classList.add("is-low-light");
        status.textContent = t("faceScanLowLight");
      } else {
        lowLight = false;
        dialog.classList.remove("is-low-light");
        samples.push(bits);
        legacySamples.push(legacyFaceHash(video));
        status.textContent = tf("faceScanFound", { current: samples.length, total: FACE_SCAN_FRAMES });
      }
      await new Promise((resolve) => setTimeout(resolve, 220));
    }
    if (faceScanState.cancelled) throw new Error(t("faceIdCancelled"));
    if (samples.length < FACE_SCAN_FRAMES) throw new Error(lowLight ? t("faceScanLowLight") : t("faceScanClear"));
    const votesNeeded = Math.ceil(samples.length / 2);
    const consensus = (group) => group[0].map((_, index) => group.filter((bits) => bits[index]).length >= votesNeeded ? 1 : 0);
    return { template: consensus(samples), legacyTemplate: consensus(legacySamples) };
  } finally {
    if (stream) stream.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    dialog.classList.remove("is-open", "is-low-light");
    dialog.setAttribute("aria-hidden", "true");
  }
}

async function refreshPasskeys() {
  if (!state.authenticated) return;
  const list = $("#passkeyList");
  try {
    const profile = await apiRequest("/api/face/profile", { headers: { Authorization: `Bearer ${state.authToken}` } });
    const saved = profile.enrolled ? t("faceScanSaved") : t("faceScanEmpty");
    list.innerHTML = `<p class="passkey-empty">${escapeHtml(saved)}<br>${escapeHtml(tf("faceScanCount", { count: profile.profileCount || 0 }))}</p>`;
  } catch (error) { list.innerHTML = `<p class="passkey-empty">${escapeHtml(error.message)}</p>`; }
}

async function faceIdLogin() {
  if (faceIdState.busy || authFlipState.animating) return;
  faceIdState.busy = true; $("#authFaceIdButton").disabled = true; authStatus(t("faceScanOpening")); showBearVerifying();
  try {
    const { template, legacyTemplate } = await captureFaceTemplate();
    const result = await apiRequest("/api/face/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template, legacyTemplate }) });
    authStatus(t("faceScanVerified")); showBearSuccess();
    await new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 250 : 900));
    await completeSignIn(result);
  } catch (error) { console.warn("[face-login]", error); authStatus(faceErrorText(error, "faceScanFailed"), true); showBearError(); }
  finally { faceIdState.busy = false; $("#authFaceIdButton").disabled = false; renderBear(); }
}

async function addPasskey() {
  if (!state.authenticated || faceIdState.busy) return;
  const password = $("#passkeyPassword").value;
  if (!password) { passkeyStatus(t("faceScanPassword"), true); $("#passkeyPassword").focus(); return; }
  faceIdState.busy = true; $("#addPasskeyButton").disabled = true; passkeyStatus(t("faceScanOpening"));
  try {
    const { template, legacyTemplate } = await captureFaceTemplate();
    await apiRequest("/api/face/enroll", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` }, body: JSON.stringify({ password, template, legacyTemplate }) });
    $("#passkeyPassword").value = ""; passkeyStatus(t("faceScanSaved")); await refreshPasskeys();
  } catch (error) { passkeyStatus(faceErrorText(error, "faceScanSaveFailed"), true); }
  finally { faceIdState.busy = false; $("#addPasskeyButton").disabled = false; }
}

async function removeFaceScan() {
  const password = $("#passkeyPassword").value;
  if (!password) { passkeyStatus(t("faceScanPassword"), true); return; }
  if (!confirm(t("faceScanRemoveConfirm"))) return;
  try { await apiRequest("/api/face/profile", { method: "DELETE", headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` }, body: JSON.stringify({ password }) }); $("#passkeyPassword").value = ""; passkeyStatus(t("faceScanRemoved")); await refreshPasskeys(); }
  catch (error) { passkeyStatus(faceErrorText(error, "faceScanSaveFailed"), true); }
}

$("#authFaceIdButton").addEventListener("click", faceIdLogin);
$("#addPasskeyButton").addEventListener("click", addPasskey);
$("#removeFaceButton").addEventListener("click", removeFaceScan);

$("#authIdentity").addEventListener("focus", () => {
  bearState.usernameFocused = true;
  clearBearWink();
  lookBearAtElement($("#authIdentity"));
  renderBear();
  scheduleBearWink(240);
});
$("#authIdentity").addEventListener("input", () => {
  bearState.usernameTyping = $("#authIdentity").value.trim().length > 0;
  renderBear();
});
$("#authIdentity").addEventListener("blur", () => {
  bearState.usernameFocused = false;
  bearState.usernameTyping = false;
  clearBearWink();
  setBearGaze(0, 0);
  renderBear();
});

authPassword().addEventListener("focus", () => {
  bearState.passwordFocused = true;
  clearBearWink();
  setBearGaze(0, 0);
  renderBear();
});
authPassword().addEventListener("input", renderBear);
authPassword().addEventListener("blur", () => {
  bearState.passwordFocused = false;
  renderBear();
  if (bearState.usernameFocused) lookBearAtElement($("#authIdentity"));
});

$("#authSubmit").addEventListener("mouseenter", () => {
  bearState.loginHover = true;
  renderBear();
});
$("#authSubmit").addEventListener("mouseleave", () => {
  bearState.loginHover = false;
  renderBear();
});

$("#authBear").addEventListener("pointerdown", (event) => {
  if (bearState.passwordFocused) event.preventDefault();
});
$("#authBear").addEventListener("click", () => {
  const password = authPassword();
  const reveal = password.type === "password";
  password.type = reveal ? "text" : "password";
  renderBear();
});

$("#authScreen").addEventListener("pointermove", (event) => {
  if (!bearState.usernameFocused) return;
  cancelAnimationFrame(bearGazeFrame);
  bearGazeFrame = requestAnimationFrame(() => lookBearAt(event.clientX, event.clientY));
});

renderBear();

$("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (authFlipState.animating) return;
  const form = event.currentTarget;
  const message = $("#authMessage");
  const data = Object.fromEntries(new FormData(form).entries());
  message.textContent = authMode === "register" ? t("authCreating") : (authMode === "login" ? t("authSigningIn") : "Please wait...");
  message.classList.remove("error");
  $("#authSubmit").disabled = true;
  // Unlock audio while the click gesture is still active, so the greeting starts instantly.
  if (authMode === "login" || authMode === "register") void ensureTtsAudioContext();

  try {
    const endpoint = authMode === "forgot-request" ? "/api/auth/password-reset/request" : (authMode === "forgot-reset" ? "/api/auth/password-reset/confirm" : `/api/auth/${authMode}`);
    const result = await apiRequest(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    if (authMode === "forgot-request") {
      flipAuthMode("forgot-reset", { message: localizedResetMessage(result.message) });
      return;
    }
    if (authMode === "forgot-reset") {
      flipAuthMode("login", { message: localizedResetMessage(result.message), resetForm: true });
      return;
    }
    if (authMode === "register") window.alert(`Your Account ID is ${result.accountId}. Save it; you will use it to sign in.`);
    await completeSignIn(result);
  } catch (error) {
    message.textContent = error.message;
    message.classList.add("error");
    const rejectedPassword = authMode === "login" && (error.status === 401 || /wrong password/i.test(error.message));
    if (rejectedPassword) showBearError();
  } finally {
    $("#authSubmit").disabled = false;
  }
});

$("#authModeToggle").addEventListener("click", () => {
  if (authFlipState.animating) return;
  flipAuthMode(authMode === "login" ? "register" : "login");
});

$("#authForgotToggle").addEventListener("click", () => {
  if (authFlipState.animating) return;
  flipAuthMode(authMode === "forgot-request" ? "login" : "forgot-request");
});

$("#recoveryEmailForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = $("#recoveryEmailMessage");
  try {
    const result = await apiRequest("/api/accounts/recovery-email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ email: $("#recoveryEmail").value })
    });
    state.recoveryEmail = result.email;
    message.textContent = "Recovery Gmail saved.";
  } catch (error) {
    message.textContent = error.message;
  }
});

$("#authLanguageToggle").addEventListener("click", () => {
  if (authFlipState.animating) return;
  state.lang = state.lang === "en" ? "ar" : "en";
  applyLanguage();
});

function clearSessionState(message = "") {
  // The public QR link is not a session credential. Keep the per-account cache
  // so signing in again on this device does not silently rotate the QR code.
  publicQrToken = "";
  publicQrUrl = "";
  state.accountId = null;
  state.authToken = null;
  state.authenticated = false;
  state.isAdmin = false;
  state.recoveryEmail = "";
  assistantChats = [];
  activeAssistantChatId = null;
  stopVoiceSession(false);
  voiceConversations = [];
  activeVoiceConversationId = null;
  renderVoice();
  renderAssistant();
  resetExam();
  setExamMode(false);
  state.user = createGuestUser();
  window.dispatchEvent(new CustomEvent("nexora:account", { detail: null }));
  $("#platform").classList.add("hidden");
  $("#settingsPage").classList.add("hidden");
  $("#profilePage").classList.add("hidden");
  $("#authForm").reset();
  showAuth(message || t("authLoggedOut"));
}

async function logoutAccount() {
  await saveAccountNow();
  if (state.authToken) {
    await apiRequest("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${state.authToken}` }
    }).catch(() => {});
  }
  clearSessionState();
}

function applyAccessibility(settings = state.user?.accessibility) {
  if (typeof applyInclusiveSettings === "function") {
    applyInclusiveSettings();
    return;
  }
  if (!settings) return;
  document.documentElement.style.setProperty("--font-scale", settings.fontScale || 1);
  document.body.classList.toggle("high-contrast", Boolean(settings.highContrast));
  document.body.classList.toggle("reading-mode", Boolean(settings.readingMode));
}

function platformHash(view) {
  return view === "select" ? "#platform" : `#platform/${view}`;
}

function applyView(view) {
  if (view !== "hub") {
    hubVoicePending = null;
    document.querySelectorAll(".hub-voice-preview").forEach((node) => node.remove());
    if (hubVoiceRecorder) stopHubVoiceRecording(true);
  }
  $$(".view").forEach((item) => item.classList.remove("active"));
  $(`#view-${view}`)?.classList.add("active");
  $$(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  if (view === "hub") renderHubApp();
  if (view === "assistant") renderAssistant();
  if (view === "voice") renderVoice();
  if (view === "admin") loadAdminOverview().catch(console.error);
}

function showPlatformPage(view = "select") {
  const detail = view !== "select";
  $("#profilePage").classList.add("hidden");
  $("#home").classList.toggle("hidden", detail);
  $("#features").classList.toggle("hidden", detail);
  $("#about").classList.remove("hidden");
  $(".nav-links").classList.toggle("hidden", detail);
  $("#platform").classList.remove("hidden");
  $("#platform").classList.toggle("platform-detail-mode", detail);
  $("#platformBackButton").classList.toggle("hidden", !detail);
}

function showLandingPage() {
  $("#profilePage").classList.add("hidden");
  $("#platform").classList.remove("hidden");
  $("#home").classList.remove("hidden");
  $("#features").classList.remove("hidden");
  $("#about").classList.remove("hidden");
  $(".nav-links").classList.remove("hidden");
  $("#platform").classList.remove("platform-detail-mode");
  $("#platformBackButton").classList.add("hidden");
  applyView("select");
}

function setView(view) {
  view = VIEWS.includes(view) ? view : "select";
  if (view === "admin" && !state.isAdmin) view = "select";
  if (state.authenticated) showPlatformPage(view);
  const hash = platformHash(view);
  if (location.hash !== hash) location.hash = hash;
  else applyView(view);
}

function handlePlatformHash() {
  const route = location.hash.slice(1);
  if (route !== "platform" && !route.startsWith("platform/")) return;
  if (!state.authenticated) return;
  let view = route === "platform" ? "select" : route.slice("platform/".length);
  view = VIEWS.includes(view) ? view : "select";
  if (view === "admin" && !state.isAdmin) view = "select";
  const hash = platformHash(view);
  if (location.hash !== hash) {
    location.hash = hash;
    return;
  }
  showPlatformPage(view);
  applyView(view);
}

function renderRoadmap() {
  const list = $("#roadmapList");
  const roadmap = state.user?.roadmap || [];
  list.innerHTML = roadmap.length
    ? roadmap.map((item) => `<div class="roadmap-item">${escapeHtml(item)}</div>`).join("")
    : `<div class="roadmap-item">${t("noRoadmap")}</div>`;
}

function setFutureChatStatus(message) {
  const node = $("#futureChatStatus");
  if (node) node.textContent = message || "";
}

function renderFutureChat() {
  const list = $("#futureChatMessages");
  if (!list) return;
  const messages = futureChats.slice(-40);
  list.innerHTML = messages.length
    ? messages.map((message) => `
      <article class="assistant-message ${message.role === "assistant" ? "assistant-message-bot" : "assistant-message-user"}">
        <strong>${message.role === "assistant" ? t("futureCoachName") : escapeHtml(state.user.profile.displayName || state.user.displayName)}</strong>
        <p>${escapeHtml(message.content || "")}</p>
      </article>
    `).join("")
    : `<p class="assistant-empty">${t("futureChatWelcome")}</p>`;
  list.scrollTop = list.scrollHeight;
  const clear = $("#futureChatClear");
  if (clear) clear.disabled = futureChatBusy || futureChats.length === 0;
}

async function loadFutureChats() {
  if (!state.authenticated || !state.authToken) return;
  try {
    const result = await apiRequest("/api/future/chats", {
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    futureChats = Array.isArray(result.messages) ? result.messages : [];
    renderFutureChat();
  } catch (error) {
    console.error(error);
  }
}

async function askFutureChat(message, options = {}) {
  const text = String(message || "").trim().slice(0, 4000);
  if (futureChatBusy) return { ok: false, message: t("futureChatBusy") };
  if (!text) return { ok: false, message: t("futureChatNeedQuestion") };
  if (!state.authenticated || !state.authToken) return { ok: false, message: t("futureChatNeedAuth") };
  futureChatBusy = true;
  setFutureChatStatus(t("assistantThinking"));
  const form = $("#futureChatForm");
  const button = form?.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  try {
    const result = await apiRequest("/api/future/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ message: text })
    });
    futureChats = Array.isArray(result.messages) ? result.messages : futureChats;
    renderFutureChat();
    setFutureChatStatus(t("assistantReady"));
    if (options.focus !== false) {
      setView("future");
      $("#futureChatMessages")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    return { ok: true, message: futureChats[futureChats.length - 1]?.content || "" };
  } catch (error) {
    console.error(error);
    setFutureChatStatus(error.message || t("futureChatError"));
    return { ok: false, message: error.message || t("futureChatError") };
  } finally {
    futureChatBusy = false;
    if (button) button.disabled = false;
  }
}

async function clearFutureChats(options = {}) {
  if (!state.authenticated || !state.authToken || futureChatBusy) return { ok: false };
  if (options.confirmed !== true && !confirm(t("futureChatClearConfirm"))) return { ok: false, cancelled: true };
  try {
    await apiRequest("/api/future/chats", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    futureChats = [];
    renderFutureChat();
    setFutureChatStatus(t("futureChatCleared"));
    return { ok: true };
  } catch (error) {
    console.error(error);
    setFutureChatStatus(error.message || t("futureChatError"));
    return { ok: false, message: error.message || t("futureChatError") };
  }
}

$("#futureChatForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = event.currentTarget.elements.message;
  const message = input.value.trim();
  if (!message) return;
  input.value = "";
  const result = await askFutureChat(message, { focus: false });
  if (!result.ok) input.value = message;
});

$("#futureChatClear")?.addEventListener("click", () => clearFutureChats());

function renderUser() {
  const displayName = state.user.profile.displayName || state.user.displayName || "NEXORA";
  $("#platform").classList.remove("hidden");
  $("#adminDashboardButton").classList.toggle("hidden", !state.isAdmin);
  $("#welcomeName").textContent = displayName;
  renderProfile();
  renderPointTotals();
  $("#badgeList").textContent = `${state.user.badges.join(" • ")} • ${state.user.streak} ${state.user.streak === 1 ? t("day") : t("days")}`;
  applyAccessibility(state.user.accessibility);
  renderRoadmap();
  renderSchoolApp();
  renderHubApp();
  renderInclusiveApp();
  renderAssistant();
}

function adminDate(value) {
  return value ? new Date(value).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US") : t("never");
}

async function loadAdminOverview() {
  if (!state.isAdmin) return;
  const result = await apiRequest("/api/admin/overview", { headers: { Authorization: `Bearer ${state.authToken}` } });
  $("#adminSummary").innerHTML = [[t("totalAccounts"), result.totalAccounts], [t("activeAccounts"), result.activeAccounts], [t("inactiveAccounts"), result.inactiveAccounts]]
    .map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${value}</strong></article>`).join("");
  $("#adminAccountList").innerHTML = result.accounts.map((account) => {
    const progress = account.progress;
    const breakdown = tf("adminPointsBreakdown", { learning: progress.learningPoints, school: progress.schoolPoints, community: progress.communityPoints });
    const removeButton = account.accountId === state.accountId ? "" : `<button class="admin-delete-button" type="button" data-admin-delete-account="${escapeHtml(account.accountId)}">${t("adminDeleteAccount")}</button>`;
    return `<article class="admin-account"><div class="admin-account-identity"><strong>${escapeHtml(account.displayName)}</strong><small>${t("accountId")}: ${escapeHtml(account.accountId)}</small></div><span class="admin-status ${account.isActive ? "active" : "inactive"}">${account.isActive ? t("activeAccounts") : t("inactiveAccounts")}</span><small>${t("lastLogin")}: ${escapeHtml(adminDate(account.lastLoginAt))}</small>${removeButton}<section class="admin-progress"><h4>${t("adminProgress")}</h4><div class="admin-progress-stats"><span><b>${progress.totalPoints}</b>${t("adminTotalPoints")}</span><span><b>${progress.completedGoals}</b>${t("adminGoalsDone")}</span><span><b>${progress.completedTasks}</b>${t("adminTasksDone")}</span><span><b>${progress.studyHours}</b>${t("adminStudyHours")}</span><span><b>${progress.streak}</b>${t("adminStreak")}</span></div><small>${escapeHtml(breakdown)}</small></section></article>`;
  }).join("");
}

let heartbeatPausedUntil = 0;
function sendAccountHeartbeat() {
  if (!state.authenticated || !state.authToken) return;
  // A server restart can reset an in-flight request. Back off briefly so a
  // single blip does not turn into a stream of failed heartbeats.
  if (Date.now() < heartbeatPausedUntil) return;
  apiRequest("/api/accounts/heartbeat", { method: "POST", headers: { Authorization: `Bearer ${state.authToken}` } })
    .catch(() => { heartbeatPausedUntil = Date.now() + 60_000; });
}

function accountInitial(name) {
  return Array.from(String(name || "N").trim())[0]?.toLocaleUpperCase() || "N";
}

function profileValue(value) {
  const text = String(value || "").trim();
  return text || "—";
}

function setProfileProgress(id, value) {
  const progress = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  $(`#${id}`).value = progress;
  $(`#${id}Value`).textContent = `${progress}%`;
}

function renderProfile() {
  const profile = state.user.profile || {};
  const displayName = profile.displayName || state.user.displayName || "NEXORA";
  const school = sisMetrics();
  const community = hubMetrics();
  const learningPoints = Number(state.user.points) || 0;
  const schoolPoints = Number(sis.points) || 0;
  const communityPoints = Number(hub.points) || 0;
  const allBadges = [...new Set([...(state.user.badges || []), ...(hub.badges || [])])];
  const initial = accountInitial(displayName);

  $("#accountProfileButton").textContent = initial;
  $("#accountProfileButton").setAttribute("aria-label", `${t("accountProfile")}: ${displayName}`);
  $("#accountProfileButton").title = t("accountProfile");
  $("#profileAvatar").textContent = initial;
  $("#profileName").textContent = displayName;
  $("#profileAccountId").textContent = `${t("accountId")}: ${state.accountId || state.user.accountId || "—"}`;
  $("#profileDisplayName").textContent = profileValue(displayName);
  $("#profileAccountValue").textContent = profileValue(state.accountId || state.user.accountId);
  $("#profileAge").textContent = profileValue(profile.age);
  $("#profileCountry").textContent = profileValue(profile.country);
  $("#profileEducation").textContent = profileValue(profile.educationLevel);
  $("#recoveryEmail").value = state.recoveryEmail || "";
  $("#profileLearningPoints").textContent = learningPoints;
  $("#profileCommunityPoints").textContent = communityPoints;
  $("#profileSchoolPoints").textContent = schoolPoints;
  $("#profileTotalPoints").textContent = learningPoints + schoolPoints + communityPoints;
  setProfileProgress("profileWeeklyProgress", school.weeklyProgress);
  setProfileProgress("profileMonthlyProgress", school.monthlyProgress);
  $("#profileCompletedGoals").textContent = school.completedGoals;
  $("#profileCompletedTasks").textContent = school.completedTasks;
  $("#profileStudyHours").textContent = school.studyHours.toFixed(1);
  $("#profileStreak").textContent = school.streak;
  $("#profileCommunityLevel").textContent = community.level;
  $("#profileAchievements").textContent = (sis.unlocked?.length || 0) + (hub.unlocked?.length || 0);
  $("#profileBadges").innerHTML = allBadges.length
    ? allBadges.map((badge) => `<span>${escapeHtml(knownBadgeLabel(badge))}</span>`).join("")
    : `<span>—</span>`;
}

function qrStatus(message, isError = false) {
  const node = $("#qrMessage");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("error", Boolean(isError));
}

function drawStudentQr(url) {
  const canvas = $("#qrCanvas");
  if (!canvas || !window.NexoraQR || !url) return false;
  window.NexoraQR.drawToCanvas(canvas, url, { scale: 8 });
  canvas.classList.remove("hidden");
  $("#qrPlaceholder").classList.add("hidden");
  $("#qrFrame").classList.remove("qr-download-open");
  $("#qrDownload").classList.remove("hidden");
  $("#qrCopyButton").classList.remove("hidden");
  $("#qrUrl").textContent = url;
  return true;
}

async function loadPublicQr() {
  if (!state.authenticated) return;
  qrStatus(t("qrLoading"));
  try {
    const query = publicQrToken ? `?token=${encodeURIComponent(publicQrToken)}` : "";
    const result = await apiRequest(`/api/profile/public-link${query}`, {
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    if (result.needsRegenerate) {
      // Legacy hash-only rows: never silently issue a new URL. Show a clear
      // message and wait for the owner to press Regenerate explicitly.
      localStorage.removeItem(publicQrStorageKey());
      resetStudentQr();
      qrStatus(t("qrNeedsRegenerate"), true);
      return;
    }
    publicQrToken = result.token;
    publicQrUrl = result.url || result.publicProfileUrl || "";
    localStorage.setItem(publicQrStorageKey(), publicQrToken);
    if (!drawStudentQr(publicQrUrl)) throw new Error(t("qrUnavailable"));
    qrStatus(t("qrReady"));
  } catch (error) {
    qrStatus(error.message || t("qrUnavailable"), true);
  }
}

function resetStudentQr() {
  publicQrToken = "";
  publicQrUrl = "";
  localStorage.removeItem(publicQrStorageKey());
  $("#qrCanvas").classList.add("hidden");
  $("#qrFrame").classList.remove("qr-download-open");
  $("#qrDownload").classList.add("hidden");
  $("#qrCopyButton").classList.add("hidden");
  $("#qrPlaceholder").classList.remove("hidden");
  $("#qrUrl").textContent = "";
}

function closeQrDownload() {
  $("#qrFrame").classList.remove("qr-download-open");
}

// The download button lives in the middle of the QR. It only appears after the
// owner taps the QR itself, so the code stays unobstructed the rest of the time.
$("#qrFrame").addEventListener("click", (event) => {
  if (event.target.closest("#qrDownload")) return;
  if (!publicQrUrl || $("#qrCanvas").classList.contains("hidden")) return;
  $("#qrFrame").classList.toggle("qr-download-open");
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("#qrFrame")) closeQrDownload();
});

$("#qrDownload").addEventListener("click", () => {
  const canvas = $("#qrCanvas");
  if (!publicQrUrl || !canvas.width) return;
  const link = document.createElement("a");
  link.download = "nexora-student-qr.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  closeQrDownload();
});

async function copyQrUrl(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // Fall back to the selection method below when the Clipboard API is blocked.
  }
  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "0";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    helper.setSelectionRange(0, helper.value.length);
    const copied = document.execCommand("copy");
    helper.remove();
    return Boolean(copied);
  } catch (error) {
    return false;
  }
}

$("#qrCopyButton").addEventListener("click", async () => {
  const url = publicQrUrl || $("#qrUrl").textContent.trim();
  if (!url) return;
  const copied = await copyQrUrl(url);
  qrStatus(copied ? t("qrCopied") : t("qrCopyFailed"), !copied);
});

$("#qrRegenerateButton").addEventListener("click", async () => {
  if (!state.authenticated || !confirm(t("qrRegenerateConfirm"))) return;
  const button = $("#qrRegenerateButton");
  button.disabled = true;
  try {
    const result = await apiRequest("/api/profile/public-link/regenerate", {
      method: "POST",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    publicQrToken = result.token;
    publicQrUrl = result.url;
    localStorage.setItem(publicQrStorageKey(), publicQrToken);
    drawStudentQr(publicQrUrl);
    qrStatus(t("qrReady"));
  } catch (error) {
    qrStatus(error.message || t("qrUnavailable"), true);
  } finally {
    button.disabled = false;
  }
});

$("#qrRevokeButton").addEventListener("click", async () => {
  if (!state.authenticated || !confirm(t("qrRevokeConfirm"))) return;
  const button = $("#qrRevokeButton");
  button.disabled = true;
  try {
    await apiRequest("/api/profile/public-link", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    resetStudentQr();
    qrStatus(t("qrRevoked"));
  } catch (error) {
    qrStatus(error.message || t("qrUnavailable"), true);
  } finally {
    button.disabled = false;
  }
});

function renderPointTotals() {
  const total = (Number(state.user?.points) || 0) + (Number(sis?.points) || 0) + (Number(hub?.points) || 0);
  $("#pointsValue").textContent = total;
  $("#profileLearningPoints").textContent = Number(state.user?.points) || 0;
  $("#profileSchoolPoints").textContent = Number(sis?.points) || 0;
  $("#profileCommunityPoints").textContent = Number(hub?.points) || 0;
  $("#profileTotalPoints").textContent = total;
}

let lastPointsTrigger = null;

function pointsDetailCopy() {
  const arabic = state.lang === "ar";
  return arabic ? {
    label: "النقاط", title: "تفاصيل نقاطك", total: "إجمالي النقاط", learning: "خريطة المستقبل", school: "ابق في المدرسة", community: "مركز الطلاب",
    intro: "النقاط تُجمع من إنجازاتك في منصات NEXORA المختلفة.", how: "كيف تجمع النقاط؟",
    learningHow: ["إكمال تقييم خريطة المستقبل وإنشاء المسار: +35 نقطة."],
    schoolHow: ["إكمال هدف دراسي: +10 نقاط.", "إكمال مهمة يومية: +5 نقاط.", "إكمال جلسة تركيز: +10 نقاط."],
    communityHow: ["إنشاء مجموعة: +20 نقطة، والانضمام لمجموعة: +10.", "إنشاء منشور: +15، والإعجاب بمنشور: +2، والرد: +5.", "طرح سؤال: +12، والإجابة: +8، وتحديد أفضل إجابة: +10.", "مشاركة ملاحظة: +10، وحفظ مورد: +8."]
  } : {
    label: "POINTS", title: "Your points details", total: "Total points", learning: "Future Map", school: "Stay In School", community: "Student Hub",
    intro: "Points are earned through your activity across the NEXORA platforms.", how: "How to earn points",
    learningHow: ["Complete the Future Map assessment and create a roadmap: +35 points."],
    schoolHow: ["Complete a study goal: +10 points.", "Complete a daily task: +5 points.", "Complete a focus session: +10 points."],
    communityHow: ["Create a group: +20 points; join a group: +10.", "Create a post: +15; like a post: +2; reply: +5.", "Ask a question: +12; answer: +8; mark a best answer: +10.", "Share a note: +10; save a resource: +8."]
  };
}

function openPointsDetails(detail = "total", trigger = null) {
  const modal = $("#pointsDetailsModal");
  const copy = pointsDetailCopy();
  const values = {
    learning: Number(state.user?.points) || 0,
    school: Number(sis?.points) || 0,
    community: Number(hub?.points) || 0
  };
  const total = values.learning + values.school + values.community;
  const titles = { learning: copy.learning, school: copy.school, community: copy.community, total: copy.total };
  const how = detail === "learning" ? copy.learningHow : detail === "school" ? copy.schoolHow : detail === "community" ? copy.communityHow : [...copy.learningHow, ...copy.schoolHow, ...copy.communityHow];
  lastPointsTrigger = trigger || document.activeElement;
  $("#pointsDetailsTitle").textContent = titles[detail] || copy.title;
  $("#pointsDetailsIntro").textContent = copy.intro;
  $("#pointsDetailsBreakdown").innerHTML = [
    [copy.learning, values.learning], [copy.school, values.school], [copy.community, values.community], [copy.total, total]
  ].map(([label, value]) => `<article><span>${escapeHtml(label)}</span><strong>${value}</strong></article>`).join("");
  $("#pointsDetailsHow").innerHTML = `<h3>${escapeHtml(copy.how)}</h3><ul>${how.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  modal.classList.remove("hidden");
  document.body.classList.add("modal-open");
  $("#pointsDetailsClose").focus();
}

function closePointsDetails() {
  const modal = $("#pointsDetailsModal");
  if (modal.classList.contains("hidden")) return;
  modal.classList.add("hidden");
  document.body.classList.remove("modal-open");
  lastPointsTrigger?.focus?.();
}

$("#pointsValue").addEventListener("click", (event) => openPointsDetails("total", event.currentTarget));
$$("[data-points-detail]").forEach((button) => button.addEventListener("click", (event) => openPointsDetails(event.currentTarget.dataset.pointsDetail, event.currentTarget)));
$("#pointsDetailsClose").addEventListener("click", closePointsDetails);
$("#pointsDetailsModal").addEventListener("click", (event) => {
  if (event.target.closest("[data-close-points-modal]")) closePointsDetails();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePointsDetails();
});

$("#langToggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "ar" : "en";
  applyLanguage();
  renderProfile();
  renderRoadmap();
  renderSchoolApp();
  renderHubApp();
  renderInclusiveApp();
  renderAssistant();
  renderExam();
  renderSettings();
  if (voiceSocket) setTimeout(() => restartVoiceSession(), 0);
});

$("#themeToggle").addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  localStorage.setItem("nexora_theme", next);
  if (typeof inc !== "undefined") {
    inc.darkMode = next === "dark";
    saveInclusive();
  }
  applyTheme();
  if (typeof renderInclusiveApp === "function") renderInclusiveApp();
  renderSettings();
});

$("#heroStart").addEventListener("click", () => location.hash = "platform");
$("#accountProfileButton").addEventListener("click", () => {
  if (!state.authenticated) return;
  renderProfile();
  $("#passkeyPassword").value = "";
  passkeyStatus("");
  refreshPasskeys();
  $("#home").classList.add("hidden");
  $("#features").classList.add("hidden");
  $("#platform").classList.add("hidden");
  $("#profilePage").classList.remove("hidden");
  $("#settingsPage").classList.add("hidden");
  $("#about").classList.add("hidden");
  $(".nav-links").classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  loadPublicQr();
});

$("#profileBackButton").addEventListener("click", () => {
  $("#profilePage").classList.add("hidden");
  $("#home").classList.remove("hidden");
  $("#features").classList.remove("hidden");
  $("#platform").classList.remove("hidden");
  $("#about").classList.remove("hidden");
  $(".nav-links").classList.remove("hidden");
  setView("select");
  $("#platform").scrollIntoView({ behavior: "smooth", block: "start" });
});

function renderSettings() {
  $("#settingsThemeValue").textContent = document.body.classList.contains("light") ? t("light") : t("dark");
  $("#settingsLanguageValue").textContent = state.lang === "ar" ? "English" : "العربية";
}

function showSettingsPage() {
  if (!state.authenticated) return;
  renderProfile();
  renderSettings();
  $("#settingsPage").classList.remove("hidden");
  $("#profilePage").classList.add("hidden");
  $("#home").classList.add("hidden");
  $("#features").classList.add("hidden");
  $("#platform").classList.add("hidden");
  $("#about").classList.add("hidden");
  $(".nav-links").classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeSettingsPage() {
  $("#settingsPage").classList.add("hidden");
  $("#home").classList.remove("hidden");
  $("#features").classList.remove("hidden");
  $("#platform").classList.remove("hidden");
  $("#about").classList.remove("hidden");
  $(".nav-links").classList.remove("hidden");
  setView("select");
  $("#platform").scrollIntoView({ behavior: "smooth", block: "start" });
}

$("#settingsNavButton").addEventListener("click", showSettingsPage);
$("#settingsBackButton").addEventListener("click", closeSettingsPage);
$("#settingsThemeButton").addEventListener("click", () => {
  $("#themeToggle").click();
  renderSettings();
});
$("#settingsLanguageButton").addEventListener("click", () => {
  $("#langToggle").click();
  renderSettings();
});
$("#settingsAccessibilityButton").addEventListener("click", () => {
  closeSettingsPage();
  setView("inclusive");
});
$("#settingsProfileButton").addEventListener("click", () => $("#accountProfileButton").click());
$("#settingsLogoutButton").addEventListener("click", () => logoutAccount());

$("#deleteAccountButton").addEventListener("click", async () => {
  const password = $("#deleteAccountPassword").value;
  const message = $("#deleteAccountMessage");
  const button = $("#deleteAccountButton");
  message.classList.remove("error");
  if (!password) {
    message.textContent = t("deletePasswordRequired");
    message.classList.add("error");
    return;
  }
  if (!confirm(t("deleteAccountConfirm"))) return;
  button.disabled = true;
  message.textContent = t("deletingAccount");
  try {
    await apiRequest("/api/accounts/me", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ password })
    });
    localStorage.removeItem("nexora_last_account");
    localStorage.removeItem("nexora_pending_account_save");
    $("#deleteAccountPassword").value = "";
    clearSessionState(t("accountDeleted"));
  } catch (error) {
    message.textContent = error.message || t("assistantSendError");
    message.classList.add("error");
    button.disabled = false;
  }
});

$(".brand").addEventListener("click", () => {
  if (!$("#profilePage").classList.contains("hidden")) $("#profileBackButton").click();
  else if (!$("#settingsPage").classList.contains("hidden")) $("#settingsBackButton").click();
});

$$(".tab").forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));
$$("[data-enter]").forEach((card) => card.addEventListener("click", () => setView(card.dataset.enter)));
$("#platformBackButton").addEventListener("click", () => setView("select"));
window.addEventListener("hashchange", () => {
  if (location.hash === "#platform" || location.hash.startsWith("#platform/")) handlePlatformHash();
  else if (!$("#profilePage").classList.contains("hidden") || !$("#settingsPage").classList.contains("hidden")) return;
  else showLandingPage();
});
$("#adminRefresh").addEventListener("click", () => loadAdminOverview().catch(console.error));
$("#adminAccountList").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-admin-delete-account]");
  if (!button || !state.isAdmin || !confirm(t("adminDeleteConfirm"))) return;
  button.disabled = true;
  try {
    await apiRequest(`/api/admin/accounts/${encodeURIComponent(button.dataset.adminDeleteAccount)}`, { method: "DELETE", headers: { Authorization: `Bearer ${state.authToken}` } });
    await loadAdminOverview();
  } catch (error) {
    alert(error.message);
    button.disabled = false;
  }
});
setInterval(sendAccountHeartbeat, 60_000);

$("#assessmentForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = Object.fromEntries(new FormData(event.currentTarget).entries());
  // Keep the exact answers so the Future Map coach can ground its replies.
  state.user.assessment = Object.fromEntries(
    ["personality", "interests", "skills", "career", "university"]
      .map((key) => [key, String(form[key] || "").trim().slice(0, 300)])
      .filter(([, value]) => value)
  );
  state.user.roadmap = [
    state.lang === "ar" ? "وضح نقاط قوتك وطريقة التعلم المناسبة لك" : "Clarify your strengths and preferred learning style",
    state.lang === "ar" ? `ابن الأساسيات لمسار ${form.career || "هدفك القادم"}` : `Build foundations for ${form.career || "your target path"}`,
    state.lang === "ar" ? "أنشئ ملف إنجازات مدرسية" : "Create a portfolio of school achievements",
    state.lang === "ar" ? "قارن بين الجامعات والمنح ومتطلبات القبول" : "Compare universities, scholarships, and admission requirements",
    state.lang === "ar" ? "راجع تقدمك شهريا وعدل خطتك" : "Review progress monthly and adjust your plan"
  ];
  state.user.points += 35;
  if (!state.user.badges.includes("Future mapper")) state.user.badges.push("Future mapper");
  saveAccount();
  renderUser();
});

document.addEventListener("mousemove", (event) => {
  const glow = $(".cursor-glow");
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle("visible", entry.isIntersecting));
}, { threshold: 0.15 });
$$(".reveal").forEach((item) => observer.observe(item));

window.addEventListener("scroll", () => {
  document.body.style.backgroundPositionY = `${window.scrollY * -0.06}px`;
});

const SIS_KEY = "nexora_stay_in_school_v2";
const sisDays = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const sisFocusSeconds = 25 * 60;
const sisBreakSeconds = 5 * 60;
const sisAchievements = [
  { id: "first-goal", icon: "G1", titleKey: "firstGoalCompleted", test: (m) => m.completedGoals >= 1 },
  { id: "seven-streak", icon: "S7", titleKey: "sevenDayStreak", test: (m) => m.streak >= 7 },
  { id: "fifty-tasks", icon: "T50", titleKey: "fiftyTasksCompleted", test: (m) => m.completedTasks >= 50 },
  { id: "hundred-hours", icon: "H100", titleKey: "hundredStudyHours", test: (m) => m.studyHours >= 100 },
  { id: "first-session", icon: "P1", titleKey: "firstStudySessionPlanned", test: (m) => m.sessions >= 1 },
  { id: "first-pomodoro", icon: "F1", titleKey: "firstPomodoroFinished", test: (m) => m.finishedPomodoros >= 1 },
  { id: "weekly-master", icon: "W", titleKey: "weeklyProgressFull", test: (m) => m.weeklyProgress >= 100 },
  { id: "ten-goals", icon: "G10", titleKey: "tenGoalsCompleted", test: (m) => m.completedGoals >= 10 }
];
const sisDefault = { goals: [], sessions: [], tasks: [], timerLogs: [], activityDates: [], unlocked: [], points: 0 };
let sis = loadSis();
let sisTimer = { mode: "focus", remaining: sisFocusSeconds, duration: sisFocusSeconds, interval: null, running: false, completedFocusSeconds: 0 };
const cairoTimeFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", hour: "numeric", minute: "2-digit", hour12: true });

function loadSis() {
  try {
    return { ...sisDefault, ...JSON.parse(localStorage.getItem(SIS_KEY)) };
  } catch {
    return structuredClone(sisDefault);
  }
}

function saveSis() {
  localStorage.setItem(SIS_KEY, JSON.stringify(sis));
  saveAccount();
  renderPointTotals();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

function sisUid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function sisToday(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function sisStartOfWeek(date = new Date()) {
  const copy = new Date(date);
  const day = (copy.getDay() + 6) % 7;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - day);
  return copy;
}

function sisEndOfWeek(date = new Date()) {
  const end = sisStartOfWeek(date);
  end.setDate(end.getDate() + 7);
  return end;
}

function sisInRange(value, start, end) {
  const date = value ? new Date(value) : null;
  return date && date >= start && date < end;
}

function sisMinutes(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let minutes = (eh * 60 + em) - (sh * 60 + sm);
  return minutes < 0 ? minutes + 1440 : minutes;
}

function displayClockTime(value) {
  if (!/^\d{1,2}:\d{2}$/.test(value)) return escapeHtml(value);
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return escapeHtml(value);
  const hour12 = hours % 12 || 12;
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function sisMarkActivity(date = sisToday()) {
  if (!sis.activityDates.includes(date)) sis.activityDates.push(date);
}

function sisStreak() {
  const active = new Set(sis.activityDates);
  const cursor = new Date();
  let count = 0;
  while (active.has(sisToday(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function sisMetrics() {
  const now = new Date();
  const weekStart = sisStartOfWeek(now);
  const weekEnd = sisEndOfWeek(now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const today = sisToday();
  const completedGoals = sis.goals.filter((goal) => goal.completed).length;
  const completedTasks = sis.tasks.filter((task) => task.completed).length;
  const todayTasks = sis.tasks.filter((task) => (task.deadline || "").slice(0, 10) === today);
  const plannedMinutes = sis.sessions.reduce((sum, session) => sum + sisMinutes(session.start, session.end), 0);
  const loggedMinutes = sis.timerLogs.reduce((sum, log) => sum + log.minutes, 0);
  const weeklyLogged = sis.timerLogs.filter((log) => sisInRange(log.date, weekStart, weekEnd)).reduce((sum, log) => sum + log.minutes, 0);
  const monthlyLogged = sis.timerLogs.filter((log) => sisInRange(log.date, monthStart, monthEnd)).reduce((sum, log) => sum + log.minutes, 0);
  const weeklyTasks = sis.tasks.filter((task) => sisInRange(task.deadline, weekStart, weekEnd));
  const monthlyTasks = sis.tasks.filter((task) => sisInRange(task.deadline, monthStart, monthEnd));
  const weeklyGoals = sis.goals.filter((goal) => !goal.dueDate || sisInRange(goal.dueDate, weekStart, weekEnd));
  const monthlyGoals = sis.goals.filter((goal) => !goal.dueDate || sisInRange(goal.dueDate, monthStart, monthEnd));
  const weeklyDone = weeklyTasks.filter((task) => task.completed).length + weeklyGoals.filter((goal) => goal.completed).length;
  const monthlyDone = monthlyTasks.filter((task) => task.completed).length + monthlyGoals.filter((goal) => goal.completed).length;
  const weeklyTotal = weeklyTasks.length + weeklyGoals.length;
  const monthlyTotal = monthlyTasks.length + monthlyGoals.length;
  return {
    completedGoals,
    completedTasks,
    todayTasks,
    studyHours: (plannedMinutes + loggedMinutes) / 60,
    weeklyProgress: Math.min(100, Math.round((weeklyTotal ? weeklyDone / weeklyTotal * 70 : 0) + Math.min(30, weeklyLogged / 600 * 30))),
    monthlyProgress: Math.min(100, Math.round((monthlyTotal ? monthlyDone / monthlyTotal * 70 : 0) + Math.min(30, monthlyLogged / 2400 * 30))),
    streak: sisStreak(),
    sessions: sis.sessions.length,
    finishedPomodoros: sis.timerLogs.length
  };
}

function sisToast(message) {
  const node = $("#sisToast");
  node.textContent = message;
  node.classList.add("show");
  setTimeout(() => node.classList.remove("show"), 2200);
}

function sisUnlock(metrics) {
  const before = sis.unlocked.length;
  sisAchievements.forEach((achievement) => {
    if (!sis.unlocked.includes(achievement.id) && achievement.test(metrics)) {
      sis.unlocked.push(achievement.id);
      sisToast(`${t("achievements")}: ${t(achievement.titleKey)}`);
    }
  });
  if (before !== sis.unlocked.length) saveSis();
}

function renderSchoolApp() {
  const metrics = sisMetrics();
  sisUnlock(metrics);
  $("#sisHeroStreak").textContent = `${metrics.streak} ${metrics.streak === 1 ? t("day") : t("days")}`;
  $("#sisDashGoals").textContent = metrics.completedGoals;
  $("#sisDashTasks").textContent = `${metrics.todayTasks.filter((task) => task.completed).length}/${metrics.todayTasks.length}`;
  $("#sisDashHours").textContent = `${metrics.studyHours.toFixed(1)}${t("hourSuffix")}`;
  $("#sisDashAchievements").textContent = sis.unlocked.length;
  $("#sisDashPoints").textContent = Number(sis.points) || 0;
  renderSisGoals();
  renderSisCalendar();
  renderSisTasks();
  renderSisCharts(metrics);
  renderSisAchievements();
  renderSisTimer();
}

function renderSisGoals() {
  $("#sisGoalList").innerHTML = sis.goals.length ? sis.goals.map((goal) => `
    <article class="sis-item ${goal.completed ? "done" : ""}">
      <div class="sis-row"><strong>${escapeHtml(goal.title)}</strong><span class="sis-pill">${goal.completed ? t("completed") : t("active")}</span></div>
      <small>${goal.dueDate ? `${t("due")} ${goal.dueDate}` : t("noDueDate")}</small>
      <div class="sis-actions">
        <button class="ghost-button" data-sis-goal-complete="${goal.id}">${goal.completed ? t("reopen") : t("complete")}</button>
        <button class="ghost-button" data-sis-goal-edit="${goal.id}">${t("edit")}</button>
        <button class="ghost-button" data-sis-goal-delete="${goal.id}">${t("delete")}</button>
      </div>
    </article>
  `).join("") : `<article class="sis-item"><strong>${t("noGoals")}</strong><small>${t("noGoalsHint")}</small></article>`;
}

function renderSisCalendar() {
  $("#sisCalendar").innerHTML = sisDays.map((day) => {
    const sessions = sis.sessions.filter((session) => session.day === day).sort((a, b) => a.start.localeCompare(b.start));
    return `
      <article class="sis-day">
        <h4>${dayLabel(day)}</h4>
        ${sessions.length ? sessions.map((session) => `
          <div class="sis-session">
            <strong>${escapeHtml(session.subject)}</strong>
            <small>${displayClockTime(session.start)} - ${displayClockTime(session.end)}</small>
            <div class="sis-actions">
              <button class="ghost-button" data-sis-session-edit="${session.id}">${t("edit")}</button>
              <button class="ghost-button" data-sis-session-delete="${session.id}">${t("delete")}</button>
            </div>
          </div>
        `).join("") : `<small>${t("noSessions")}</small>`}
      </article>
    `;
  }).join("");
}

function renderSisTasks() {
  $("#sisTaskList").innerHTML = sis.tasks.length ? [...sis.tasks].sort((a, b) => a.deadline.localeCompare(b.deadline)).map((task) => `
    <article class="sis-item ${task.completed ? "done" : ""}">
      <div class="sis-row">
        <div><strong>${escapeHtml(task.title)}</strong><small>${t("deadline")} ${new Date(task.deadline).toLocaleString()}</small></div>
        <span class="sis-pill ${task.priority.toLowerCase()}">${priorityLabel(task.priority)}</span>
      </div>
      <div class="sis-actions">
        <button class="ghost-button" data-sis-task-complete="${task.id}">${task.completed ? t("reopen") : t("complete")}</button>
        <button class="ghost-button" data-sis-task-edit="${task.id}">${t("edit")}</button>
        <button class="ghost-button" data-sis-task-delete="${task.id}">${t("delete")}</button>
      </div>
    </article>
  `).join("") : `<article class="sis-item"><strong>${t("noDailyTasks")}</strong><small>${t("noDailyTasksHint")}</small></article>`;
}

function renderSisCharts(metrics) {
  const completed = [[t("goals"), metrics.completedGoals], [t("tasks"), metrics.completedTasks], [t("pomodoros"), metrics.finishedPomodoros]];
  const maxCompleted = Math.max(1, ...completed.map((item) => item[1]));
  $("#sisCompletionChart").innerHTML = completed.map(([label, value]) => `
    <div class="sis-bar"><span style="height:${Math.max(8, value / maxCompleted * 140)}px"></span><small>${label}<br>${value}</small></div>
  `).join("");
  const hours = sisDays.map((day) => [dayLabel(day), sis.sessions.filter((session) => session.day === day).reduce((sum, session) => sum + sisMinutes(session.start, session.end), 0) / 60]);
  const maxHours = Math.max(1, ...hours.map((item) => item[1]));
  $("#sisHoursChart").innerHTML = hours.map(([label, value]) => `
    <div class="sis-bar"><span style="height:${Math.max(8, value / maxHours * 140)}px"></span><small>${label}<br>${value.toFixed(1)}${t("hourSuffix")}</small></div>
  `).join("");
  $("#sisWeeklyRing").style.background = `conic-gradient(var(--accent) ${metrics.weeklyProgress * 3.6}deg, rgba(255,255,255,0.15) 0deg)`;
  $("#sisMonthlyRing").style.background = `conic-gradient(var(--accent-2) ${metrics.monthlyProgress * 3.6}deg, rgba(255,255,255,0.15) 0deg)`;
  $("#sisWeeklyValue").textContent = `${metrics.weeklyProgress}%`;
  $("#sisMonthlyValue").textContent = `${metrics.monthlyProgress}%`;
}

function renderSisAchievements() {
  $("#sisAchievementList").innerHTML = sisAchievements.map((achievement) => `
    <article class="sis-achievement ${sis.unlocked.includes(achievement.id) ? "unlocked" : ""}">
      <span>${achievement.icon}</span>
      <strong>${t(achievement.titleKey)}</strong>
      <small>${sis.unlocked.includes(achievement.id) ? t("unlocked") : t("lockedRequirement")}</small>
    </article>
  `).join("");
}

function renderCairoClock() {
  const node = $("#sisCairoClock span");
  if (node) node.textContent = cairoTimeFormatter.format(new Date());
}

function renderSisTimer() {
  renderCairoClock();
  const min = Math.floor(sisTimer.remaining / 60).toString().padStart(2, "0");
  const sec = Math.floor(sisTimer.remaining % 60).toString().padStart(2, "0");
  const progress = ((sisTimer.duration - sisTimer.remaining) / sisTimer.duration) * 360;
  $("#sisTimerDisplay").textContent = `${min}:${sec}`;
  $("#sisTimerMode").textContent = sisTimer.mode === "focus" ? t("focusSession") : t("shortBreak");
  $("#sisTimerStatus").textContent = sisTimer.running ? t("running") : sisTimer.remaining === sisTimer.duration ? t("ready") : t("paused");
  $("#sisTimerRing").style.background = `conic-gradient(var(--accent) ${progress}deg, rgba(255,255,255,0.15) 0deg)`;
}

function sisResetForm(form, button, label) {
  form.reset();
  form.elements.id.value = "";
  form.querySelector(".primary-button").textContent = label;
  button.classList.add("hidden");
}

$("#sisGoalForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.goals.find((goal) => goal.id === data.id), { title: data.title.trim(), dueDate: data.dueDate });
  else sis.goals.unshift({ id: sisUid(), title: data.title.trim(), dueDate: data.dueDate, completed: false, createdAt: new Date().toISOString() });
  saveSis();
  sisResetForm(form, $("#sisCancelGoalEdit"), t("addGoal"));
  renderSchoolApp();
});

$("#sisGoalList").addEventListener("click", (event) => {
  const id = event.target.dataset.sisGoalComplete || event.target.dataset.sisGoalEdit || event.target.dataset.sisGoalDelete;
  if (!id) return;
  const goal = sis.goals.find((item) => item.id === id);
  if (event.target.dataset.sisGoalComplete) {
    goal.completed = !goal.completed;
    if (goal.completed) {
      sisMarkActivity();
      if (!goal.rewarded) {
        sis.points = (Number(sis.points) || 0) + 10;
        goal.rewarded = true;
      }
    }
  }
  if (event.target.dataset.sisGoalEdit) {
    const form = $("#sisGoalForm");
    form.elements.id.value = goal.id;
    form.elements.title.value = goal.title;
    form.elements.dueDate.value = goal.dueDate || "";
    form.querySelector(".primary-button").textContent = t("saveGoal");
    $("#sisCancelGoalEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisGoalDelete) sis.goals = sis.goals.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelGoalEdit").addEventListener("click", () => sisResetForm($("#sisGoalForm"), $("#sisCancelGoalEdit"), t("addGoal")));

$("#sisSessionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.sessions.find((session) => session.id === data.id), data);
  else {
    sis.sessions.push({ id: sisUid(), day: data.day, subject: data.subject.trim(), start: data.start, end: data.end });
    sisMarkActivity();
  }
  saveSis();
  sisResetForm(form, $("#sisCancelSessionEdit"), t("addSession"));
  renderSchoolApp();
});

$("#sisCalendar").addEventListener("click", (event) => {
  const id = event.target.dataset.sisSessionEdit || event.target.dataset.sisSessionDelete;
  if (!id) return;
  const session = sis.sessions.find((item) => item.id === id);
  if (event.target.dataset.sisSessionEdit) {
    const form = $("#sisSessionForm");
    form.elements.id.value = session.id;
    form.elements.day.value = session.day;
    form.elements.subject.value = session.subject;
    form.elements.start.value = session.start;
    form.elements.end.value = session.end;
    form.querySelector(".primary-button").textContent = t("saveSession");
    $("#sisCancelSessionEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisSessionDelete) sis.sessions = sis.sessions.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelSessionEdit").addEventListener("click", () => sisResetForm($("#sisSessionForm"), $("#sisCancelSessionEdit"), t("addSession")));

$("#sisTaskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(sis.tasks.find((task) => task.id === data.id), { title: data.title.trim(), priority: data.priority, deadline: data.deadline });
  else sis.tasks.unshift({ id: sisUid(), title: data.title.trim(), priority: data.priority, deadline: data.deadline, completed: false, createdAt: new Date().toISOString() });
  saveSis();
  sisResetForm(form, $("#sisCancelTaskEdit"), t("addTask"));
  renderSchoolApp();
});

$("#sisTaskList").addEventListener("click", (event) => {
  const id = event.target.dataset.sisTaskComplete || event.target.dataset.sisTaskEdit || event.target.dataset.sisTaskDelete;
  if (!id) return;
  const task = sis.tasks.find((item) => item.id === id);
  if (event.target.dataset.sisTaskComplete) {
    task.completed = !task.completed;
    if (task.completed) {
      sisMarkActivity();
      if (!task.rewarded) {
        sis.points = (Number(sis.points) || 0) + 5;
        task.rewarded = true;
      }
    }
  }
  if (event.target.dataset.sisTaskEdit) {
    const form = $("#sisTaskForm");
    form.elements.id.value = task.id;
    form.elements.title.value = task.title;
    form.elements.priority.value = task.priority;
    form.elements.deadline.value = task.deadline;
    form.querySelector(".primary-button").textContent = t("saveTask");
    $("#sisCancelTaskEdit").classList.remove("hidden");
  }
  if (event.target.dataset.sisTaskDelete) sis.tasks = sis.tasks.filter((item) => item.id !== id);
  saveSis();
  renderSchoolApp();
});

$("#sisCancelTaskEdit").addEventListener("click", () => sisResetForm($("#sisTaskForm"), $("#sisCancelTaskEdit"), t("addTask")));

function sisSetTimerMode(mode) {
  sisTimer.mode = mode;
  sisTimer.duration = mode === "focus" ? sisFocusSeconds : sisBreakSeconds;
  sisTimer.remaining = sisTimer.duration;
  sisTimer.running = false;
  clearInterval(sisTimer.interval);
  renderSisTimer();
}

function sisTickTimer() {
  sisTimer.remaining -= 1;
  if (sisTimer.mode === "focus") sisTimer.completedFocusSeconds += 1;
  if (sisTimer.remaining <= 0) {
    clearInterval(sisTimer.interval);
    sisTimer.running = false;
    if (sisTimer.mode === "focus") {
      sis.timerLogs.push({ id: sisUid(), minutes: Math.round(sisTimer.completedFocusSeconds / 60), date: new Date().toISOString() });
      sis.points = (Number(sis.points) || 0) + 10;
      sisTimer.completedFocusSeconds = 0;
      sisMarkActivity();
      saveSis();
      sisToast(t("focusCompleteToast"));
      sisSetTimerMode("break");
    } else {
      sisToast(t("breakCompleteToast"));
      sisSetTimerMode("focus");
    }
    renderSchoolApp();
    return;
  }
  renderSisTimer();
}

$("#sisStartTimer").addEventListener("click", () => {
  if (sisTimer.running) return;
  sisTimer.running = true;
  sisTimer.interval = setInterval(sisTickTimer, 1000);
  renderSisTimer();
});

$("#sisPauseTimer").addEventListener("click", () => {
  if (!sisTimer.running) return;
  clearInterval(sisTimer.interval);
  sisTimer.running = false;
  renderSisTimer();
});

$("#sisResumeTimer").addEventListener("click", () => {
  if (sisTimer.running || sisTimer.remaining === sisTimer.duration) return;
  sisTimer.running = true;
  sisTimer.interval = setInterval(sisTickTimer, 1000);
  renderSisTimer();
});

$("#sisResetTimer").addEventListener("click", () => {
  sisTimer.completedFocusSeconds = 0;
  sisSetTimerMode("focus");
});

$("#sisClearData").addEventListener("click", () => {
  if (!confirm(t("clearSchoolConfirm"))) return;
  sis = structuredClone(sisDefault);
  saveSis();
  sisSetTimerMode("focus");
  renderSchoolApp();
});

const HUB_KEY = "nexora_student_hub_v1";
const HUB_SUBJECT_LIMIT = 7;
const HUB_SHARED_KEYS = ["groups", "posts", "questions", "notes", "subjects", "resources"];
const hubRewards = [
  { id: "first-group", icon: "G", titleKey: "groupStarter", test: (m) => m.groupsCreated >= 1 },
  { id: "team-player", icon: "J", titleKey: "teamPlayer", test: (m) => m.groupsJoined >= 1 },
  { id: "first-post", icon: "P", titleKey: "firstPost", test: (m) => m.postsCreated >= 1 },
  { id: "helpful-answer", icon: "A", titleKey: "helpfulAnswer", test: (m) => m.answersGiven >= 1 },
  { id: "best-answer", icon: "BA", titleKey: "bestAnswerBadge", test: (m) => m.bestAnswers >= 1 },
  { id: "note-sharer", icon: "N", titleKey: "noteSharer", test: (m) => m.notes >= 1 },
  { id: "resource-curator", icon: "R", titleKey: "resourceCurator", test: (m) => m.resources >= 1 },
  { id: "community-leader", icon: "L5", titleKey: "communityLeader", test: (m) => m.level >= 5 }
];
const hubDefault = {
  groups: [],
  joinedGroupIds: [],
  posts: [],
  questions: [],
  notes: [],
  subjects: [],
  resources: [],
  likedPostIds: [],
  points: 0,
  badges: ["New Member"],
  unlocked: []
};
let hub = loadHub();
let hubDeleted = Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, []]));

function loadHub() {
  try {
    return normalizeHub({ ...hubDefault, ...JSON.parse(localStorage.getItem(HUB_KEY)) });
  } catch {
    return structuredClone(hubDefault);
  }
}

function normalizeHub(data) {
  const hubData = { ...hubDefault, ...data };
  HUB_SHARED_KEYS.forEach((key) => {
    hubData[key] = Array.isArray(hubData[key]) ? hubData[key] : [];
  });
  hubData.joinedGroupIds = Array.isArray(hubData.joinedGroupIds) ? hubData.joinedGroupIds : [];
  hubData.groups = hubData.groups.map((group) => {
    const item = group && typeof group === "object" ? group : {};
    const seenMemberIds = new Set();
    return {
      ...item,
      publicConsent: item.publicConsent === true,
      messages: (Array.isArray(item.messages) ? item.messages : []).filter((message) => message && typeof message === "object" && message.id).slice(-200),
      members: (Array.isArray(item.members) ? item.members : []).reduce((validMembers, member) => {
        const accountId = String(member?.accountId || "").trim();
        if (!accountId || seenMemberIds.has(accountId)) return validMembers;
        seenMemberIds.add(accountId);
        validMembers.push({ ...member, accountId, displayName: String(member.displayName || "").trim().slice(0, 80), progress: Math.min(100, Math.max(0, Number(member.progress) || 0)) });
        return validMembers;
      }, [])
    };
  });
  hubData.likedPostIds = Array.isArray(hubData.likedPostIds) ? hubData.likedPostIds : [];
  hubData.badges = Array.isArray(hubData.badges) ? hubData.badges : ["New Member"];
  hubData.unlocked = Array.isArray(hubData.unlocked) ? hubData.unlocked : [];
  hubData.points = Number.isFinite(Number(hubData.points)) ? Number(hubData.points) : 0;
  hubData.posts = hubData.posts.map((post) => {
    const item = post && typeof post === "object" ? post : {};
    return {
      likes: 0,
      replies: [],
      ...item,
      likes: Number.isFinite(Number(item.likes)) ? Number(item.likes) : 0,
      replies: Array.isArray(item.replies) ? item.replies : []
    };
  });
  hubData.questions = hubData.questions.map((question) => {
    const item = question && typeof question === "object" ? question : {};
    return {
      answers: [],
      ...item,
      answers: Array.isArray(item.answers) ? item.answers : []
    };
  });
  const resourceSubjects = (hubData.resources || []).map((resource) => resource.subject || resource.category).filter(Boolean);
  hubData.subjects = [...new Set([...(hubData.subjects || []), ...resourceSubjects].map((subject) => String(subject).trim()).filter(Boolean))].slice(0, HUB_SUBJECT_LIMIT);
  return hubData;
}

function sharedHubPayload() {
  return Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, hub[key] || []]));
}

function stampHubItem(item = {}) {
  return { ...item, creatorId: state.accountId || "local", creatorName: hubMemberIdentity().displayName };
}

function stampHubChild(item = {}) {
  return { ...item, authorId: state.accountId || "local", authorName: hubMemberIdentity().displayName };
}

function hubAuthorName(item = {}) {
  return String(item.creatorName || item.authorName || item.creatorId || item.authorId || "Student").trim();
}

function safeHubImage(value) {
  const image = String(value || "");
  return /^data:image\/(png|jpeg|webp|gif);base64,/i.test(image) ? image : "";
}

function hubImageMarkup(value) {
  const image = safeHubImage(value);
  return image ? `<img class="hub-image" src="${image}" alt="${t("imagePreview")}" tabindex="0" role="button" aria-label="${t("imagePreview")}">` : "";
}

function openHubImage(image) {
  const safeImage = safeHubImage(image);
  if (!safeImage) return;
  const dialog = $("#hubImageDialog");
  $("#hubImagePreview").src = safeImage;
  $("#hubImageDownload").href = safeImage;
  if (!dialog.open) dialog.showModal();
}

function readHubImage(file) {
  if (!file) return Promise.resolve("");
  const accepted = ["image/png", "image/jpeg", "image/webp", "image/gif"];
  if (!accepted.includes(file.type) || file.size > 1024 * 1024) {
    return Promise.reject(new Error(t("imageTooLarge")));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(t("imageReadError")));
    reader.readAsDataURL(file);
  });
}

function normalizeResourceUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

function hubMemberIdentity() {
  const accountId = state.accountId || "local";
  return {
    accountId,
    displayName: state.user?.profile?.displayName || state.user?.displayName || accountId
  };
}

function markHubDeleted(key, id) {
  if (!hubDeleted[key]) hubDeleted[key] = [];
  if (!hubDeleted[key].includes(id)) hubDeleted[key].push(id);
}

async function loadSharedHub() {
  if (!state.authenticated) return;
  const result = await apiRequest("/api/hub", { headers: { Authorization: `Bearer ${state.authToken}` } });
  hub = normalizeHub({ ...hub, ...(result.hub || {}) });
  try {
    localStorage.setItem(HUB_KEY, JSON.stringify(hub));
  } catch (quotaError) {
    console.warn("Could not cache hub locally:", quotaError.message);
  }
}

function saveSharedHub() {
  if (!state.authenticated) return Promise.resolve();
  const deleted = structuredClone(hubDeleted);
  return apiRequest("/api/hub", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
    body: JSON.stringify({ hub: sharedHubPayload(), deleted })
  }).then((result) => {
    hub = normalizeHub({ ...hub, ...(result.hub || {}) });
    hubDeleted = Object.fromEntries(HUB_SHARED_KEYS.map((key) => [key, []]));
    try {
      localStorage.setItem(HUB_KEY, JSON.stringify(hub));
    } catch (quotaError) {
      console.warn("Could not cache hub locally:", quotaError.message);
    }
  });
}

function saveHub() {
  try {
    localStorage.setItem(HUB_KEY, JSON.stringify(hub));
  } catch (quotaError) {
    console.warn("Could not cache hub locally:", quotaError.message);
  }
  saveSharedHub().catch(console.error);
  saveAccount();
  renderPointTotals();
}

function hubUid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hubToast(message) {
  const node = $("#hubToast");
  node.textContent = message;
  node.classList.add("show");
  setTimeout(() => node.classList.remove("show"), 2200);
}

function addHubPoints(points, reason) {
  hub.points += points;
  saveHub();
  if (reason) hubToast(`+${points} ${t("points")}: ${reason}`);
}

function hubMetrics() {
  const accountId = state.accountId || "local";
  const answersGiven = hub.questions.reduce((sum, question) => sum + question.answers.filter((answer) => (answer.authorId || answer.creatorId || accountId) === accountId).length, 0);
  const bestAnswers = hub.questions.reduce((sum, question) => sum + question.answers.filter((answer) => answer.best && (answer.authorId || answer.creatorId || accountId) === accountId).length, 0);
  const level = Math.max(1, Math.floor(hub.points / 100) + 1);
  return {
    groupsCreated: hub.groups.filter((group) => (group.creatorId || accountId) === accountId).length,
    groupsJoined: hub.joinedGroupIds.length,
    postsCreated: hub.posts.filter((post) => (post.creatorId || accountId) === accountId).length,
    questionsAsked: hub.questions.filter((question) => (question.creatorId || accountId) === accountId).length,
    answersGiven,
    bestAnswers,
    notes: hub.notes.filter((note) => (note.creatorId || accountId) === accountId).length,
    resources: hub.resources.filter((resource) => (resource.creatorId || accountId) === accountId).length,
    level
  };
}

function hubUnlock(metrics) {
  const before = hub.unlocked.length;
  hubRewards.forEach((reward) => {
    if (!hub.unlocked.includes(reward.id) && reward.test(metrics)) {
      hub.unlocked.push(reward.id);
      if (!hub.badges.includes(reward.titleKey)) hub.badges.push(reward.titleKey);
      hubToast(`${t("unlocked")}: ${t(reward.titleKey)}`);
    }
  });
  if (before !== hub.unlocked.length) saveHub();
}

function renderHubApp() {
  const metrics = hubMetrics();
  hubUnlock(metrics);
  $("#hubLevel").textContent = `${t("level")} ${metrics.level}`;
  $("#hubBadges").textContent = hub.badges.map(knownBadgeLabel).join(" • ");
  $("#hubGroupsJoined").textContent = metrics.groupsJoined;
  $("#hubPostsCreated").textContent = metrics.postsCreated;
  $("#hubQuestionsAsked").textContent = metrics.questionsAsked;
  $("#hubAnswersGiven").textContent = metrics.answersGiven;
  $("#hubPoints").textContent = hub.points;
  renderHubGroups();
  renderHubPosts();
  renderHubQuestions();
  renderHubNotes();
  renderHubResources();
  renderHubRewards(metrics);
}

$("#view-hub").addEventListener("click", (event) => {
  const image = event.target.closest(".hub-image");
  if (image) openHubImage(image.src);
});

$("#view-hub").addEventListener("keydown", (event) => {
  const image = event.target.closest(".hub-image");
  if (image && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openHubImage(image.src);
  }
});

$("#hubImageClose").addEventListener("click", () => $("#hubImageDialog").close());
$("#hubImageDialog").addEventListener("click", (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });

function hubIsOwnMessage(message) {
  return (message.authorId || message.creatorId || "local") === (state.accountId || "local");
}

function hubSafeAudio(value) {
  const source = String(value || "");
  // MediaRecorder data URLs include MIME parameters such as audio/webm;codecs=opus.
  return /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9._-]+=[a-z0-9._-]+)*;base64,[A-Za-z0-9+/=\s]+$/i.test(source) ? source : "";
}

function hubDurationLabel(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function hubMessageTimeMarkup(message) {
  const raw = String(message.createdAt || message.timestamp || "").trim();
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "";
  let label;
  try {
    label = new Intl.DateTimeFormat(state.lang === "ar" ? "ar-EG" : "en-GB", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    }).format(date);
  } catch (error) {
    label = raw.slice(0, 40);
  }
  return `<time class="hub-message-time" datetime="${escapeHtml(raw)}">${escapeHtml(label)}</time>`;
}

function hubChatMessageMarkup(group, message) {
  const own = hubIsOwnMessage(message);
  const quote = message.replyTo
    ? `<div class="hub-reply-quote"><strong>${escapeHtml(message.replyTo.author || "")}</strong><span>${escapeHtml(message.replyTo.body || "")}</span></div>`
    : "";
  const audio = hubSafeAudio(message.audio);
  const content = audio
    ? `<span class="hub-voice-label">🎙 ${t("voiceMessage")} · ${hubDurationLabel(message.duration)}</span><audio class="hub-voice-player" controls preload="metadata" src="${audio}"></audio>`
    : `<span>${escapeHtml(message.body)}</span>`;
  return `
    <div class="hub-chat-message ${own ? "is-own" : ""}">
      <div class="hub-chat-meta">
        <small>${escapeHtml(hubAuthorName(message))}</small>
        <button class="hub-message-reply" type="button" data-hub-reply-group="${escapeHtml(group.id)}" data-hub-reply-message="${escapeHtml(message.id)}" aria-label="${t("replyToMessage")}" title="${t("replyToMessage")}">↩</button>
      </div>
      ${quote}${content}
      ${hubMessageTimeMarkup(message)}
    </div>
  `;
}

function hubVoicePreviewMarkup(groupId) {
  if (!hubVoicePending || hubVoicePending.groupId !== groupId) return "";
  return `
    <div class="hub-voice-preview">
      <span>🎙 ${t("voiceReady")} · ${hubDurationLabel(hubVoicePending.duration)}</span>
      <audio class="hub-voice-player" controls preload="metadata" src="${hubVoicePending.audio}"></audio>
      <div class="hub-voice-preview-actions">
        <button class="ghost-button" type="button" data-hub-voice-discard="${escapeHtml(groupId)}">${t("delete")}</button>
        <button class="primary-button" type="button" data-hub-voice-send="${escapeHtml(groupId)}">${t("send")}</button>
      </div>
    </div>
  `;
}

function renderHubGroups() {
  $("#hubGroupList").innerHTML = hub.groups.length ? hub.groups.map((group) => {
    const accountId = state.accountId || "local";
    const member = group.members.find((item) => item.accountId === accountId);
    const joined = Boolean(member) || hub.joinedGroupIds.includes(group.id);
    const membersCount = group.members.length + (joined && !member ? 1 : 0);
    const progress = member?.progress || 0;
    const membersList = group.members.length ? group.members.map((item) => `
      <div class="hub-member-progress">
        <div><strong>${escapeHtml(item.displayName || item.accountId)}</strong><span>${item.progress}%</span></div>
        <progress value="${item.progress}" max="100">${item.progress}%</progress>
      </div>
    `).join("") : `<small>${t("noMembersYet")}</small>`;
    const chatMessages = (group.messages || []).slice(-50);
    const replyPreview = hubChatReply?.groupId === group.id ? `
      <div class="hub-reply-preview">
        <span>${t("replyingTo")} <strong>${escapeHtml(hubChatReply.author)}</strong>: ${escapeHtml(hubChatReply.excerpt)}</span>
        <button class="ghost-button" type="button" data-hub-cancel-reply="${escapeHtml(group.id)}">${t("cancel")}</button>
      </div>
    ` : "";
    const chatPane = joined ? `
      <section class="hub-group-chat">
        <strong>${t("groupChat")}</strong>
        <div class="hub-chat-messages">${chatMessages.length ? chatMessages.map((message) => hubChatMessageMarkup(group, message)).join("") : `<small>${t("startGroupChat")}</small>`}</div>
        <div class="hub-chat-compose">
          ${replyPreview}
          ${hubVoicePreviewMarkup(group.id)}
          <form class="hub-chat-form" data-hub-group-chat="${escapeHtml(group.id)}">
            <input name="message" required maxlength="300" placeholder="${t("groupMessagePh")}">
            <div class="hub-chat-form-actions">
              <button class="hub-voice-record" type="button" data-hub-voice-record="${escapeHtml(group.id)}" aria-label="${t("recordVoice")}" title="${t("recordVoice")}">🎙</button>
              <button class="ghost-button hub-chat-send" type="submit">${t("send")}</button>
            </div>
            <span class="hub-voice-status" aria-live="polite"></span>
          </form>
        </div>
      </section>
    ` : "";
    const infoPane = `
      <aside class="hub-group-members">
        <div class="hub-row"><strong>${escapeHtml(group.name)}</strong><span class="hub-pill blue">${escapeHtml(group.subject)}</span></div>
        <p>${escapeHtml(group.description || t("noDescription"))}</p>
        <div class="hub-meta">
          <span class="hub-pill gold">${membersCount} ${t("members")}</span>
          <span class="hub-pill ${group.publicConsent ? "" : "blue"}">${group.publicConsent ? t("messagesPublic") : t("messagesPrivate")}</span>
          <small>${joined ? t("member") : t("openGroup")}</small>
        </div>
        <small>${t("groupProgress")}</small>
        <div class="hub-members-list">${membersList}</div>
        ${joined ? `
          <form class="hub-group-progress" data-hub-group-progress="${group.id}">
            <label for="group-progress-${group.id}">${t("myProgress")}</label>
            <input id="group-progress-${group.id}" name="progress" type="number" min="0" max="100" step="1" value="${progress}" aria-label="${t("progressPercent")}">
            <span>%</span>
            <button class="ghost-button" type="submit">${t("saveProgress")}</button>
          </form>
        ` : ""}
        <div class="hub-actions">
          <button class="ghost-button" data-hub-group-toggle="${group.id}">${joined ? t("leave") : t("join")}</button>
          <button class="ghost-button" data-hub-group-edit="${group.id}">${t("edit")}</button>
          <button class="ghost-button" data-hub-group-delete="${group.id}">${t("delete")}</button>
        </div>
      </aside>
    `;
    return `<div class="hub-group-pair">${chatPane}${infoPane}</div>`;
  }).join("") : `<article class="hub-card"><strong>${t("noStudyGroups")}</strong><small>${t("noStudyGroupsHint")}</small></article>`;
  $("#hubGroupList").querySelectorAll(".hub-chat-messages").forEach((element) => {
    element.scrollTop = element.scrollHeight;
  });
  syncHubVoiceControls();
}

function hubChatFormFor(groupId) {
  return [...document.querySelectorAll(".hub-chat-form")].find((form) => form.dataset.hubGroupChat === groupId) || null;
}

function hubVoiceElapsed() {
  return Math.min(HUB_VOICE_LIMIT_MS, Math.max(0, Date.now() - hubVoiceStartedAt));
}

function hubVoiceTimeLabel() {
  const total = Math.floor(hubVoiceElapsed() / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function syncHubVoiceControls() {
  document.querySelectorAll(".hub-chat-form").forEach((form) => {
    const recording = Boolean(hubVoiceRecorder) && form.dataset.hubGroupChat === hubVoiceGroupId;
    const input = form.querySelector('input[name="message"]');
    const send = form.querySelector(".hub-chat-send");
    const record = form.querySelector(".hub-voice-record");
    const status = form.querySelector(".hub-voice-status");
    form.classList.toggle("is-recording", recording);
    if (input) input.disabled = recording;
    if (send) send.disabled = recording;
    if (record) {
      record.textContent = recording ? "■" : "🎙";
      record.classList.toggle("is-recording", recording);
      const label = recording ? t("stopVoice") : t("recordVoice");
      record.setAttribute("aria-label", label);
      record.title = label;
    }
    if (status) status.textContent = recording ? tf("voiceRecording", { time: hubVoiceTimeLabel() }) : "";
  });
}

function releaseHubVoiceStream() {
  hubVoiceStream?.getTracks().forEach((track) => track.stop());
  hubVoiceStream = null;
}

function persistHubVoiceRecording(groupId, durationMs, recorder, discard) {
  const blob = new Blob(hubVoiceChunks, { type: recorder.mimeType || "audio/webm" });
  hubVoiceChunks = [];
  if (discard || !blob.size) return;
  if (blob.size > HUB_VOICE_MAX_BYTES) {
    hubToast(t("voiceTooLarge"));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const audio = String(reader.result || "");
    if (!hubSafeAudio(audio)) {
      hubToast(t("voiceError"));
      return;
    }
    hubVoicePending = { groupId, audio, duration: Math.max(1, Math.round(durationMs / 1000)) };
    renderHubApp();
  };
  reader.readAsDataURL(blob);
}

function stopHubVoiceRecording(discard = false) {
  if (!hubVoiceRecorder) return;
  const recorder = hubVoiceRecorder;
  const groupId = hubVoiceGroupId;
  const durationMs = hubVoiceElapsed();
  clearInterval(hubVoiceTimer);
  hubVoiceTimer = null;
  hubVoiceRecorder = null;
  hubVoiceGroupId = null;
  hubVoiceStartedAt = 0;
  if (recorder.state !== "inactive") {
    // `stop()` emits the final dataavailable event before `stop`.  Keep the
    // microphone stream alive until then; stopping it first can produce an
    // empty/truncated blob in Chromium and Safari.
    recorder.onstop = () => {
      releaseHubVoiceStream();
      persistHubVoiceRecording(groupId, durationMs, recorder, discard);
    };
    recorder.stop();
  } else {
    releaseHubVoiceStream();
    persistHubVoiceRecording(groupId, durationMs, recorder, discard);
  }
  syncHubVoiceControls();
}

function sendHubVoicePending(groupId) {
  const pending = hubVoicePending;
  if (!pending || pending.groupId !== groupId) return;
  const group = hub.groups.find((item) => item.id === groupId);
  if (!group || !hub.joinedGroupIds.includes(groupId)) return;
  group.messages = Array.isArray(group.messages) ? group.messages : [];
  group.messages.push(stampHubChild({
    id: hubUid(),
    body: t("voiceMessage"),
    audio: pending.audio,
    duration: pending.duration,
    createdAt: new Date().toISOString()
  }));
  group.messages = group.messages.slice(-200);
  hubVoicePending = null;
  hubChatReply = null;
  saveHub();
  renderHubApp();
}

async function startHubVoiceRecording(groupId) {
  if (hubVoiceRecorder) return;
  hubVoicePending = null;
  document.querySelectorAll(".hub-voice-preview").forEach((node) => node.remove());
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    hubToast(t("voiceError"));
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    hubVoiceStream = stream;
    hubVoiceChunks = [];
    hubVoiceGroupId = groupId;
    hubVoiceStartedAt = Date.now();
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => { if (event.data?.size) hubVoiceChunks.push(event.data); };
    recorder.onerror = () => {
      clearInterval(hubVoiceTimer);
      hubVoiceTimer = null;
      hubVoiceRecorder = null;
      hubVoiceGroupId = null;
      releaseHubVoiceStream();
      syncHubVoiceControls();
      hubToast(t("voiceError"));
    };
    hubVoiceRecorder = recorder;
    recorder.start();
    hubVoiceTimer = setInterval(() => {
      if (hubVoiceElapsed() >= HUB_VOICE_LIMIT_MS) {
        stopHubVoiceRecording();
        hubToast(t("voiceTooLong"));
      } else {
        syncHubVoiceControls();
      }
    }, 250);
    syncHubVoiceControls();
  } catch {
    releaseHubVoiceStream();
    syncHubVoiceControls();
    hubToast(t("voiceError"));
  }
}

function renderHubPosts() {
  $("#hubPostList").innerHTML = hub.posts.length ? hub.posts.map((post) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(post.title)}</strong><span class="hub-pill">${post.likes} ${t("likes")}</span></div>
      <p>${escapeHtml(post.body)}</p>${hubImageMarkup(post.image)}
      <small>${escapeHtml(hubAuthorName(post))} · ${t("created")} ${new Date(post.createdAt).toLocaleString()}</small>
      <div class="hub-actions">
        <button class="ghost-button" data-hub-post-like="${post.id}">${hub.likedPostIds.includes(post.id) ? t("unlike") : t("like")}</button>
        <button class="ghost-button" data-hub-post-edit="${post.id}">${t("edit")}</button>
        <button class="ghost-button" data-hub-post-delete="${post.id}">${t("delete")}</button>
      </div>
      <div class="hub-replies">
        ${post.replies.length ? post.replies.map((reply) => `<div class="hub-reply"><strong>${escapeHtml(hubAuthorName(reply))}</strong><span>${escapeHtml(reply.body)}</span>${hubImageMarkup(reply.image)}</div>`).join("") : `<small>${t("noReplies")}</small>`}
      </div>
      <form class="hub-reply-box" data-hub-post-reply="${post.id}">
        <input name="reply" required maxlength="240" placeholder="${t("replyPostPh")}">
        <label class="hub-file-picker"><span>${t("attachImage")}</span><input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>
        <button class="ghost-button">${t("reply")}</button>
      </form>
    </article>
  `).join("") : `<article class="hub-card"><strong>${t("noPostsYet")}</strong><small>${t("noPostsHint")}</small></article>`;
}

function renderHubQuestions() {
  const query = $("#hubQuestionSearch").value.trim().toLowerCase();
  const questions = hub.questions.filter((question) => {
    const haystack = `${question.title} ${question.details}`.toLowerCase();
    return haystack.includes(query);
  });
  $("#hubQuestionList").innerHTML = questions.length ? questions.map((question) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(question.title)}</strong><span class="hub-pill gold">${question.answers.length} ${t("answers")}</span></div>
      <p>${escapeHtml(question.details)}</p>${hubImageMarkup(question.image)}
      <small>${escapeHtml(hubAuthorName(question))} · ${t("asked")} ${new Date(question.createdAt).toLocaleString()}</small>
      <div class="hub-actions">
        <button class="ghost-button" data-hub-question-edit="${question.id}">${t("edit")}</button>
        <button class="ghost-button" data-hub-question-delete="${question.id}">${t("delete")}</button>
      </div>
      <div class="hub-answers">
        ${question.answers.length ? question.answers.map((answer) => `
          <div class="hub-answer ${answer.best ? "best" : ""}">
            <div class="hub-row">
              <span><strong>${escapeHtml(hubAuthorName(answer))}</strong> ${escapeHtml(answer.body)}${hubImageMarkup(answer.image)}</span>
              <button class="ghost-button" data-hub-best-answer="${question.id}" data-answer-id="${answer.id}">${answer.best ? t("bestAnswer") : t("markBest")}</button>
            </div>
          </div>
        `).join("") : `<small>${t("noAnswers")}</small>`}
      </div>
      <form class="hub-answer-box" data-hub-question-answer="${question.id}">
        <input name="answer" required maxlength="300" placeholder="${t("answerQuestionPh")}">
        <label class="hub-file-picker"><span>${t("attachImage")}</span><input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label>
        <button class="ghost-button">${t("answer")}</button>
      </form>
    </article>
  `).join("") : `<article class="hub-card"><strong>${t("noMatchingQuestions")}</strong><small>${t("noMatchingQuestionsHint")}</small></article>`;
}

function renderHubNotes() {
  if (!hub.notes.length) {
    $("#hubNoteList").innerHTML = `<article class="hub-card"><strong>${t("noSharedNotes")}</strong><small>${t("noSharedNotesHint")}</small></article>`;
    return;
  }
  const subjects = [...new Set(hub.notes.map((note) => note.subject))].sort();
  $("#hubNoteList").innerHTML = subjects.map((subject) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(subject)}</strong><span class="hub-pill blue">${hub.notes.filter((note) => note.subject === subject).length} ${t("notes")}</span></div>
      ${hub.notes.filter((note) => note.subject === subject).map((note) => `
        <div class="hub-reply">
          <div class="hub-row"><strong>${escapeHtml(note.title)}</strong><small>${escapeHtml(hubAuthorName(note))} · ${new Date(note.createdAt).toLocaleDateString()}</small></div>
          <p>${escapeHtml(note.content)}</p>${hubImageMarkup(note.image)}
          <div class="hub-actions">
            <button class="ghost-button" data-hub-note-edit="${note.id}">${t("edit")}</button>
            <button class="ghost-button" data-hub-note-delete="${note.id}">${t("delete")}</button>
          </div>
        </div>
      `).join("")}
    </article>
  `).join("");
}

function renderHubResources() {
  hub.subjects = [...new Set((hub.subjects || []).map((subject) => subject.trim()).filter(Boolean))].slice(0, HUB_SUBJECT_LIMIT);
  const subjectSelect = $("#hubResourceForm").elements.subject;
  subjectSelect.innerHTML = hub.subjects.map((subject) => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("");
  $("#hubResourceForm").querySelector(".primary-button").disabled = !hub.subjects.length;
  $("#hubShowSubjectForm").disabled = hub.subjects.length >= HUB_SUBJECT_LIMIT;
  $("#hubSubjectList").innerHTML = hub.subjects.length
    ? hub.subjects.map((subject) => `<span class="hub-subject-chip">${escapeHtml(subject)}<button type="button" data-hub-subject-delete="${escapeHtml(subject)}">${t("delete")}</button></span>`).join("")
    : `<small>${t("noSubjects")}</small>`;

  if (!hub.subjects.length && !hub.resources.length) {
    $("#hubResourceList").innerHTML = `<article class="hub-card"><strong>${t("noResources")}</strong><small>${t("noResourcesHint")}</small></article>`;
    return;
  }
  const subjects = [...new Set([...hub.subjects, ...hub.resources.map((resource) => resource.subject || resource.category || t("resourcesLibrary"))])].sort();
  $("#hubResourceList").innerHTML = subjects.map((subject) => `
    <article class="hub-card">
      <div class="hub-row"><strong>${escapeHtml(subject)}</strong><span class="hub-pill">${hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).length}</span></div>
      ${hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).length ? hub.resources.filter((resource) => (resource.subject || resource.category || t("resourcesLibrary")) === subject).map((resource) => `
        <div class="hub-reply">
          <div class="hub-row"><strong>${escapeHtml(resource.title)}</strong><small>${new Date(resource.createdAt).toLocaleDateString()}</small></div>
          ${resource.url ? `<a class="hub-resource-link" href="${escapeHtml(normalizeResourceUrl(resource.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(resource.url)}</a>` : `<small>${t("savedLocally")}</small>`}
          <div class="hub-actions"><button class="ghost-button" data-hub-resource-delete="${resource.id}">${t("delete")}</button></div>
        </div>
      `).join("") : `<small>${t("noResourcesInSubject")}</small>`}
    </article>
  `).join("");
}

function renderHubRewards(metrics) {
  $("#hubRewardList").innerHTML = hubRewards.map((reward) => `
    <article class="hub-reward ${hub.unlocked.includes(reward.id) ? "unlocked" : ""}">
      <span>${reward.icon}</span>
      <strong>${t(reward.titleKey)}</strong>
      <small>${hub.unlocked.includes(reward.id) ? t("unlocked") : t("locked")} • ${t("level")} ${metrics.level}</small>
    </article>
  `).join("");
}

function hubResetForm(form, button, label) {
  form.reset();
  form.elements.id.value = "";
  form.querySelector(".primary-button").textContent = label;
  button.classList.add("hidden");
}

$("#hubGroupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.id) Object.assign(hub.groups.find((group) => group.id === data.id), { name: data.name.trim(), subject: data.subject.trim(), description: data.description.trim(), publicConsent: data.publicConsent === "on" });
  else {
    const member = hubMemberIdentity();
    const groupId = hubUid();
    hub.groups.unshift(stampHubItem({ id: groupId, name: data.name.trim(), subject: data.subject.trim(), description: data.description.trim(), publicConsent: data.publicConsent === "on", members: [{ ...member, progress: 0, joinedAt: new Date().toISOString() }], createdAt: new Date().toISOString() }));
    if (!hub.joinedGroupIds.includes(groupId)) hub.joinedGroupIds.push(groupId);
    addHubPoints(20, t("createGroup"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelGroupEdit"), t("createGroup"));
  renderHubApp();
});

$("#hubGroupList").addEventListener("click", (event) => {
  const replyButton = event.target.closest("[data-hub-reply-message]");
  if (replyButton) {
    const groupId = replyButton.dataset.hubReplyGroup;
    const messageId = replyButton.dataset.hubReplyMessage;
    const group = hub.groups.find((item) => item.id === groupId);
    const message = group?.messages?.find((item) => item.id === messageId);
    if (group && message) {
      hubChatReply = {
        groupId,
        messageId,
        author: hubAuthorName(message),
        excerpt: hubSafeAudio(message.audio) ? t("voiceMessage") : String(message.body || "").slice(0, 80)
      };
      renderHubApp();
      hubChatFormFor(groupId)?.querySelector('input[name="message"]')?.focus();
    }
    return;
  }
  const cancelReply = event.target.closest("[data-hub-cancel-reply]");
  if (cancelReply) {
    hubChatReply = null;
    renderHubApp();
    return;
  }
  const voiceButton = event.target.closest("[data-hub-voice-record]");
  if (voiceButton) {
    if (hubVoiceRecorder) stopHubVoiceRecording();
    else startHubVoiceRecording(voiceButton.dataset.hubVoiceRecord);
    return;
  }
  const sendVoice = event.target.closest("[data-hub-voice-send]");
  if (sendVoice) {
    sendHubVoicePending(sendVoice.dataset.hubVoiceSend);
    return;
  }
  const discardVoice = event.target.closest("[data-hub-voice-discard]");
  if (discardVoice) {
    hubVoicePending = null;
    renderHubApp();
    return;
  }
  const id = event.target.dataset.hubGroupToggle || event.target.dataset.hubGroupEdit || event.target.dataset.hubGroupDelete;
  if (!id) return;
  const group = hub.groups.find((item) => item.id === id);
  if (event.target.dataset.hubGroupToggle) {
    const joined = hub.joinedGroupIds.includes(id);
    const member = hubMemberIdentity();
    const accountId = member.accountId;
    group.members = Array.isArray(group.members) ? group.members : [];
    if (joined) {
      hub.joinedGroupIds = hub.joinedGroupIds.filter((groupId) => groupId !== id);
      group.members = group.members.filter((member) => member.accountId !== accountId);
    } else {
      hub.joinedGroupIds = [...hub.joinedGroupIds, id];
      group.members.push({ ...member, progress: 0, joinedAt: new Date().toISOString() });
    }
    if (!joined) addHubPoints(10, t("join"));
  }
  if (event.target.dataset.hubGroupEdit) {
    const form = $("#hubGroupForm");
    form.elements.id.value = group.id;
    form.elements.name.value = group.name;
    form.elements.subject.value = group.subject;
    form.elements.description.value = group.description || "";
    form.elements.publicConsent.checked = group.publicConsent === true;
    form.querySelector(".primary-button").textContent = t("saveGroup");
    $("#hubCancelGroupEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubGroupDelete) {
    markHubDeleted("groups", id);
    hub.groups = hub.groups.filter((item) => item.id !== id);
    hub.joinedGroupIds = hub.joinedGroupIds.filter((groupId) => groupId !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubGroupList").addEventListener("submit", (event) => {
  const form = event.target.closest("[data-hub-group-progress]");
  const chatForm = event.target.closest("[data-hub-group-chat]");
  if (chatForm) {
    event.preventDefault();
    const group = hub.groups.find((item) => item.id === chatForm.dataset.hubGroupChat);
    const body = String(new FormData(chatForm).get("message") || "").trim();
    if (!group || !hub.joinedGroupIds.includes(group.id) || !body) return;
    const reply = hubChatReply?.groupId === group.id ? hubChatReply : null;
    group.messages = Array.isArray(group.messages) ? group.messages : [];
    group.messages.push(stampHubChild({
      id: hubUid(),
      body,
      createdAt: new Date().toISOString(),
      ...(reply ? { replyTo: { id: reply.messageId, author: reply.author, body: reply.excerpt } } : {})
    }));
    group.messages = group.messages.slice(-200);
    hubChatReply = null;
    saveHub();
    renderHubApp();
    return;
  }
  if (!form) return;
  event.preventDefault();
  const group = hub.groups.find((item) => item.id === form.dataset.hubGroupProgress);
  const member = group?.members?.find((item) => item.accountId === (state.accountId || "local"));
  if (!member) return;
  member.progress = Math.min(100, Math.max(0, Number(form.elements.progress.value) || 0));
  member.updatedAt = new Date().toISOString();
  saveHub();
  renderHubApp();
});

$("#hubCancelGroupEdit").addEventListener("click", () => hubResetForm($("#hubGroupForm"), $("#hubCancelGroupEdit"), t("createGroup")));

$("#hubPostForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const image = await readHubImage(form.elements.image.files[0]);
    if (data.id) Object.assign(hub.posts.find((post) => post.id === data.id), { title: data.title.trim(), body: data.body.trim(), ...(image ? { image } : {}) });
  else {
    hub.posts.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), body: data.body.trim(), image, likes: 0, replies: [], createdAt: new Date().toISOString() }));
    addHubPoints(15, t("createPost"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelPostEdit"), t("createPost"));
  renderHubApp();
  } catch (error) { hubToast(error.message); }
});

$("#hubPostList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubPostLike || event.target.dataset.hubPostEdit || event.target.dataset.hubPostDelete;
  if (!id) return;
  const post = hub.posts.find((item) => item.id === id);
  if (event.target.dataset.hubPostLike) {
    const liked = hub.likedPostIds.includes(id);
    hub.likedPostIds = liked ? hub.likedPostIds.filter((postId) => postId !== id) : [...hub.likedPostIds, id];
    post.likes = Math.max(0, (Number(post.likes) || 0) + (liked ? -1 : 1));
    if (!liked) addHubPoints(2, t("like"));
  }
  if (event.target.dataset.hubPostEdit) {
    const form = $("#hubPostForm");
    form.elements.id.value = post.id;
    form.elements.title.value = post.title;
    form.elements.body.value = post.body;
    form.querySelector(".primary-button").textContent = t("savePost");
    $("#hubCancelPostEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubPostDelete) {
    markHubDeleted("posts", id);
    hub.posts = hub.posts.filter((item) => item.id !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubPostList").addEventListener("submit", async (event) => {
  if (!event.target.dataset.hubPostReply) return;
  event.preventDefault();
  const post = hub.posts.find((item) => item.id === event.target.dataset.hubPostReply);
  const body = new FormData(event.target).get("reply").trim();
  try {
    const image = await readHubImage(event.target.elements.image.files[0]);
    post.replies.push(stampHubChild({ id: hubUid(), body, image, createdAt: new Date().toISOString() }));
  } catch (error) { hubToast(error.message); return; }
  addHubPoints(5, t("reply"));
  saveHub();
  renderHubApp();
});

$("#hubCancelPostEdit").addEventListener("click", () => hubResetForm($("#hubPostForm"), $("#hubCancelPostEdit"), t("createPost")));

$("#hubQuestionForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const image = await readHubImage(form.elements.image.files[0]);
    if (data.id) Object.assign(hub.questions.find((question) => question.id === data.id), { title: data.title.trim(), details: data.details.trim(), ...(image ? { image } : {}) });
  else {
    hub.questions.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), details: data.details.trim(), image, answers: [], createdAt: new Date().toISOString() }));
    addHubPoints(12, t("askQuestion"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelQuestionEdit"), t("askQuestion"));
  renderHubApp();
  } catch (error) { hubToast(error.message); }
});

$("#hubQuestionList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubQuestionEdit || event.target.dataset.hubQuestionDelete || event.target.dataset.hubBestAnswer;
  if (!id) return;
  const question = hub.questions.find((item) => item.id === id);
  if (event.target.dataset.hubQuestionEdit) {
    const form = $("#hubQuestionForm");
    form.elements.id.value = question.id;
    form.elements.title.value = question.title;
    form.elements.details.value = question.details;
    form.querySelector(".primary-button").textContent = t("saveQuestion");
    $("#hubCancelQuestionEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubQuestionDelete) {
    markHubDeleted("questions", id);
    hub.questions = hub.questions.filter((item) => item.id !== id);
  }
  if (event.target.dataset.hubBestAnswer) {
    question.answers.forEach((answer) => { answer.best = answer.id === event.target.dataset.answerId; });
    addHubPoints(10, t("bestAnswer"));
  }
  saveHub();
  renderHubApp();
});

$("#hubQuestionList").addEventListener("submit", async (event) => {
  if (!event.target.dataset.hubQuestionAnswer) return;
  event.preventDefault();
  const question = hub.questions.find((item) => item.id === event.target.dataset.hubQuestionAnswer);
  const body = new FormData(event.target).get("answer").trim();
  try {
    const image = await readHubImage(event.target.elements.image.files[0]);
    question.answers.push(stampHubChild({ id: hubUid(), body, image, best: false, createdAt: new Date().toISOString() }));
  } catch (error) { hubToast(error.message); return; }
  addHubPoints(8, t("answer"));
  saveHub();
  renderHubApp();
});

$("#hubQuestionSearch").addEventListener("input", renderHubQuestions);
$("#hubCancelQuestionEdit").addEventListener("click", () => hubResetForm($("#hubQuestionForm"), $("#hubCancelQuestionEdit"), t("askQuestion")));

$("#hubNoteForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const image = await readHubImage(form.elements.image.files[0]);
    if (data.id) Object.assign(hub.notes.find((note) => note.id === data.id), { title: data.title.trim(), subject: data.subject.trim(), content: data.content.trim(), ...(image ? { image } : {}) });
  else {
    hub.notes.unshift(stampHubItem({ id: hubUid(), title: data.title.trim(), subject: data.subject.trim(), content: data.content.trim(), image, createdAt: new Date().toISOString() }));
    addHubPoints(10, t("createNote"));
  }
  saveHub();
  hubResetForm(form, $("#hubCancelNoteEdit"), t("createNote"));
  renderHubApp();
  } catch (error) { hubToast(error.message); }
});

$("#hubNoteList").addEventListener("click", (event) => {
  const id = event.target.dataset.hubNoteEdit || event.target.dataset.hubNoteDelete;
  if (!id) return;
  const note = hub.notes.find((item) => item.id === id);
  if (event.target.dataset.hubNoteEdit) {
    const form = $("#hubNoteForm");
    form.elements.id.value = note.id;
    form.elements.title.value = note.title;
    form.elements.subject.value = note.subject;
    form.elements.content.value = note.content;
    form.querySelector(".primary-button").textContent = t("saveNote");
    $("#hubCancelNoteEdit").classList.remove("hidden");
  }
  if (event.target.dataset.hubNoteDelete) {
    markHubDeleted("notes", id);
    hub.notes = hub.notes.filter((item) => item.id !== id);
  }
  saveHub();
  renderHubApp();
});

$("#hubCancelNoteEdit").addEventListener("click", () => hubResetForm($("#hubNoteForm"), $("#hubCancelNoteEdit"), t("createNote")));

$("#hubShowSubjectForm").addEventListener("click", () => {
  if (hub.subjects.length >= HUB_SUBJECT_LIMIT) {
    hubToast(t("subjectLimit"));
    return;
  }
  $("#hubSubjectForm").classList.remove("hidden");
  $("#hubSubjectForm").elements.subject.focus();
});

$("#hubCancelSubject").addEventListener("click", () => {
  $("#hubSubjectForm").reset();
  $("#hubSubjectForm").classList.add("hidden");
});

$("#hubSubjectForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const subject = new FormData(event.currentTarget).get("subject").trim();
  if (!subject) return;
  if (hub.subjects.length >= HUB_SUBJECT_LIMIT && !hub.subjects.includes(subject)) {
    hubToast(t("subjectLimit"));
    return;
  }
  if (!hub.subjects.includes(subject)) hub.subjects.push(subject);
  event.currentTarget.reset();
  event.currentTarget.classList.add("hidden");
  saveHub();
  renderHubApp();
});

$("#hubSubjectList").addEventListener("click", (event) => {
  const subject = event.target.dataset.hubSubjectDelete;
  if (!subject) return;
  markHubDeleted("subjects", subject);
  hub.resources.filter((resource) => (resource.subject || resource.category) === subject).forEach((resource) => markHubDeleted("resources", resource.id));
  hub.subjects = hub.subjects.filter((item) => item !== subject);
  hub.resources = hub.resources.filter((resource) => (resource.subject || resource.category) !== subject);
  saveHub();
  renderHubApp();
});

$("#hubResourceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (!hub.subjects.includes(data.subject)) return;
  const url = normalizeResourceUrl(data.url);
  if (data.url.trim() && !url) {
    hubToast(t("invalidLink"));
    return;
  }
  hub.resources.unshift(stampHubItem({ id: hubUid(), subject: data.subject, title: data.title.trim(), url, createdAt: new Date().toISOString() }));
  addHubPoints(8, t("saveResource"));
  event.currentTarget.reset();
  saveHub();
  renderHubApp();
});

$("#hubResourceList").addEventListener("click", (event) => {
  if (!event.target.dataset.hubResourceDelete) return;
  markHubDeleted("resources", event.target.dataset.hubResourceDelete);
  hub.resources = hub.resources.filter((resource) => resource.id !== event.target.dataset.hubResourceDelete);
  saveHub();
  renderHubApp();
});

const INC_KEY = "nexora_inclusive_learning_v1";
const incDefault = {
  fontScale: 1,
  highContrast: false,
  darkMode: (localStorage.getItem("nexora_theme") || "dark") === "dark",
  readingMode: false,
  dyslexiaMode: false,
  colorTheme: "default"
};
let inc = loadInclusive();

function loadInclusive() {
  try {
    return { ...incDefault, ...JSON.parse(localStorage.getItem(INC_KEY)) };
  } catch {
    return structuredClone(incDefault);
  }
}

function saveInclusive() {
  localStorage.setItem(INC_KEY, JSON.stringify(inc));
  localStorage.setItem("nexora_theme", inc.darkMode ? "dark" : "light");
  saveAccount();
}

function inclusiveActiveFeatures() {
  return [
    inc.fontScale !== 1,
    inc.highContrast,
    inc.darkMode,
    inc.readingMode,
    inc.dyslexiaMode,
    inc.colorTheme !== "default"
  ].filter(Boolean).length;
}

function accessibilityScore() {
  const active = inclusiveActiveFeatures();
  return Math.min(100, Math.round((active / 6) * 100));
}

function colorThemeLabel(value = inc.colorTheme) {
  const keys = { default: "defaultTheme", protanopia: "protanopia", deuteranopia: "deuteranopia", tritanopia: "tritanopia" };
  return t(keys[value] || "defaultTheme");
}

function applyInclusiveSettings() {
  document.documentElement.style.setProperty("--font-scale", inc.fontScale);
  document.body.classList.toggle("high-contrast", inc.highContrast);
  document.body.classList.toggle("reading-mode", inc.readingMode);
  document.body.classList.toggle("inc-dyslexia", inc.dyslexiaMode);
  document.body.classList.toggle("light", !inc.darkMode);
  ["default", "protanopia", "deuteranopia", "tritanopia"].forEach((theme) => {
    document.body.classList.toggle(`inc-${theme}`, theme !== "default" && inc.colorTheme === theme);
  });
}

function renderInclusiveApp() {
  applyInclusiveSettings();
  const active = inclusiveActiveFeatures();
  $("#incScore").textContent = `${accessibilityScore()}%`;
  $("#incActiveCount").textContent = `${active} ${active === 1 ? t("activeFeature") : t("activeFeatures")}`;
  $("#incFontValue").textContent = `${Math.round(inc.fontScale * 100)}%`;
  $("#incContrastValue").textContent = inc.highContrast ? t("on") : t("off");
  $("#incThemeValue").textContent = inc.darkMode ? t("dark") : t("light");
  $("#incReadingValue").textContent = inc.readingMode ? t("on") : t("off");
  $("#incColorValue").textContent = colorThemeLabel();
  $("#incFontRange").value = inc.fontScale;
  $("#incHighContrast").checked = inc.highContrast;
  $("#incDarkMode").checked = inc.darkMode;
  $("#incReadingMode").checked = inc.readingMode;
  $("#incDyslexiaMode").checked = inc.dyslexiaMode;
  $$(".inc-theme").forEach((button) => button.classList.toggle("active", button.dataset.incTheme === inc.colorTheme));
  $("#incCurrentSettings").innerHTML = [
    [t("fontSizeTitle"), `${Math.round(inc.fontScale * 100)}%`],
    [t("highContrast"), inc.highContrast ? t("enabled") : t("disabled")],
    [t("darkMode"), inc.darkMode ? t("enabled") : t("disabled")],
    [t("readingModeTitle"), inc.readingMode ? t("enabled") : t("disabled")],
    [t("dyslexiaFriendly"), inc.dyslexiaMode ? t("enabled") : t("disabled")],
    [t("colorBlindTheme"), colorThemeLabel()]
  ].map(([label, value]) => `<div><strong>${label}</strong><span>${value}</span></div>`).join("");
}

function updateInclusive(mutator) {
  mutator();
  inc.fontScale = Math.min(1.6, Math.max(0.85, Number(inc.fontScale.toFixed(2))));
  saveInclusive();
  renderInclusiveApp();
}

$("#incIncreaseFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale += 0.05; }));
$("#incDecreaseFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale -= 0.05; }));
$("#incResetFont").addEventListener("click", () => updateInclusive(() => { inc.fontScale = 1; }));
$("#incFontRange").addEventListener("input", (event) => updateInclusive(() => { inc.fontScale = Number(event.target.value); }));
$("#incHighContrast").addEventListener("change", (event) => updateInclusive(() => { inc.highContrast = event.target.checked; }));
$("#incDarkMode").addEventListener("change", (event) => updateInclusive(() => { inc.darkMode = event.target.checked; }));
$("#incReadingMode").addEventListener("change", (event) => updateInclusive(() => { inc.readingMode = event.target.checked; }));
$("#incDyslexiaMode").addEventListener("change", (event) => updateInclusive(() => { inc.dyslexiaMode = event.target.checked; }));

$("#incColorThemes").addEventListener("click", (event) => {
  if (!event.target.closest("[data-inc-theme]")) return;
  const button = event.target.closest("[data-inc-theme]");
  updateInclusive(() => { inc.colorTheme = button.dataset.incTheme; });
});

$("#incResetAll").addEventListener("click", () => {
  inc = structuredClone(incDefault);
  saveInclusive();
  renderInclusiveApp();
});

document.addEventListener("keydown", (event) => {
  const tag = event.target.tagName;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || event.target.isContentEditable) return;
  const key = event.key.toLowerCase();
  if (key === "+" || key === "=") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale += 0.05; });
  }
  if (key === "-") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale -= 0.05; });
  }
  if (key === "0") {
    event.preventDefault();
    updateInclusive(() => { inc.fontScale = 1; });
  }
  if (key === "h") updateInclusive(() => { inc.highContrast = !inc.highContrast; });
  if (key === "d") updateInclusive(() => { inc.darkMode = !inc.darkMode; });
  if (key === "r") updateInclusive(() => { inc.readingMode = !inc.readingMode; });
  if (key === "y") updateInclusive(() => { inc.dyslexiaMode = !inc.dyslexiaMode; });
});

async function loadAssistantChats() {
  try {
    const result = await apiRequest("/api/assistant/chats", {
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    assistantChats = Array.isArray(result.chats) ? result.chats : [];
    activeAssistantChatId = assistantChats[0]?.id || null;
    renderAssistant();
  } catch (error) {
    console.error(error);
    $("#assistantStatus").textContent = error.message;
  }
}

function renderAssistant() {
  const chat = assistantChats.find((item) => item.id === activeAssistantChatId);
  $("#assistantChatList").innerHTML = assistantChats.length
    ? [...assistantChats].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).map((item) => `
      <div class="assistant-chat-item">
        <button class="assistant-chat-button ${item.id === activeAssistantChatId ? "active" : ""}" type="button" data-assistant-chat="${escapeHtml(item.id)}" ${assistantBusy ? "disabled" : ""}>${escapeHtml(item.title || t("newChat"))}</button>
        <button class="assistant-delete-chat" type="button" data-delete-assistant-chat="${escapeHtml(item.id)}" aria-label="${t("deleteChat")}" title="${t("deleteChat")}" ${assistantBusy ? "disabled" : ""}>×</button>
      </div>
    `).join("")
    : `<p class="assistant-empty">${t("assistantNoChats")}</p>`;
  $("#assistantClearChats").disabled = assistantBusy || assistantChats.length === 0;
  const messageList = $("#assistantMessages");
  const messages = chat?.messages || [];
  const visibleMessages = messages.slice(-40);
  messageList.innerHTML = messages.length
    ? `${messages.length > visibleMessages.length ? `<p class="assistant-history-note">${tf("assistantOlderMessages", { count: messages.length - visibleMessages.length })}</p>` : ""}
      ${visibleMessages.map((message) => `
      <article class="assistant-message ${message.role === "assistant" ? "assistant-message-bot" : "assistant-message-user"}">
        <strong>${message.role === "assistant" ? t("nexoraName") : escapeHtml(state.user.profile.displayName || state.user.displayName)}</strong>
        <p>${escapeHtml(message.content || "")}</p>
        ${message.attachments?.length ? `<small>${message.attachments.map((file) => escapeHtml(file.name)).join(" · ")}</small>` : ""}
      </article>
    `).join("")}`
    : `<p class="assistant-welcome">${t("assistantWelcome")}</p>`;
  messageList.scrollTop = messageList.scrollHeight;
  if (!assistantBusy && !$("#assistantStatus").textContent) $("#assistantStatus").textContent = t("assistantReady");
}

function readAssistantFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function renderFileChips(input, container) {
  container.innerHTML = [...input.files].map((file, index) => `
    <span class="file-chip">
      <span class="file-chip-name">${escapeHtml(file.name)}</span>
      <button class="file-chip-remove" type="button" data-file-index="${index}" aria-label="${t("removeFile")}" title="${t("removeFile")}">×</button>
    </span>
  `).join("");
}

function removeFileAt(input, container, index) {
  const files = [...input.files];
  if (!Number.isInteger(index) || index < 0 || index >= files.length) return;
  files.splice(index, 1);
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
  renderFileChips(input, container);
}

function clearSelectedFiles(input, container) {
  input.value = "";
  renderFileChips(input, container);
}

$("#assistantFileNames").addEventListener("click", (event) => {
  const button = event.target.closest("[data-file-index]");
  if (!button) return;
  removeFileAt($("#assistantFiles"), $("#assistantFileNames"), Number(button.dataset.fileIndex));
  $("#assistantStatus").textContent = t("fileRemoved");
});

$("#assistantNewChat").addEventListener("click", () => {
  activeAssistantChatId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  clearSelectedFiles($("#assistantFiles"), $("#assistantFileNames"));
  $("#assistantStatus").textContent = t("assistantReady");
  renderAssistant();
});

$("#assistantChatList").addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-assistant-chat]");
  if (deleteButton) {
    deleteAssistantChat(deleteButton.dataset.deleteAssistantChat);
    return;
  }
  const button = event.target.closest("[data-assistant-chat]");
  if (!button) return;
  activeAssistantChatId = button.dataset.assistantChat;
  $("#assistantStatus").textContent = t("assistantReady");
  renderAssistant();
});

async function deleteAssistantChat(chatId) {
  if (assistantBusy) return;
  if (!confirm(t("deleteChatConfirm"))) return;
  try {
    await apiRequest(`/api/assistant/chats/${encodeURIComponent(chatId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    assistantChats = assistantChats.filter((chat) => chat.id !== chatId);
    if (activeAssistantChatId === chatId) activeAssistantChatId = assistantChats[0]?.id || null;
    $("#assistantStatus").textContent = t("assistantReady");
    renderAssistant();
  } catch (error) {
    console.error(error);
    $("#assistantStatus").textContent = error.message || t("assistantSendError");
  }
}

$("#assistantClearChats").addEventListener("click", async () => {
  if (assistantBusy || !assistantChats.length || !confirm(t("deleteAllChatsConfirm"))) return;
  try {
    await apiRequest("/api/assistant/chats", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    assistantChats = [];
    activeAssistantChatId = null;
    $("#assistantStatus").textContent = t("chatsDeleted");
    renderAssistant();
    $("#assistantStatus").textContent = t("chatsDeleted");
  } catch (error) {
    console.error(error);
    $("#assistantStatus").textContent = error.message || t("assistantSendError");
  }
});

$("#assistantFiles").addEventListener("change", (event) => {
  renderFileChips(event.target, $("#assistantFileNames"));
});

$("#assistantForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (assistantBusy) return;
  const form = event.currentTarget;
  const message = form.elements.message.value.trim();
  const files = [...$("#assistantFiles").files];
  const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (files.length > 3 || files.reduce((size, file) => size + file.size, 0) > 20 * 1024 * 1024) {
    $("#assistantStatus").textContent = t("assistantFileLimit");
    return;
  }
  if (files.some((file) => !allowedTypes.includes(file.type))) {
    $("#assistantStatus").textContent = t("assistantFileType");
    return;
  }
  if (!message) {
    $("#assistantStatus").textContent = t("assistantSendError");
    form.elements.message.focus();
    return;
  }
  form.elements.message.value = "";
  clearSelectedFiles($("#assistantFiles"), $("#assistantFileNames"));

  assistantBusy = true;
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  $("#assistantStatus").textContent = t("assistantThinking");
  try {
    const encodedFiles = await Promise.all(files.map(async (file) => ({
      name: file.name,
      mimeType: file.type,
      data: await readAssistantFile(file)
    })));
    const chatId = activeAssistantChatId || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const result = await apiRequest("/api/assistant/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ chatId, message, files: encodedFiles })
    });
    const existingIndex = assistantChats.findIndex((chat) => chat.id === result.chat.id);
    if (existingIndex >= 0) assistantChats[existingIndex] = result.chat;
    else assistantChats.unshift(result.chat);
    activeAssistantChatId = result.chat.id;
    $("#assistantStatus").textContent = t("assistantReady");
    renderAssistant();
  } catch (error) {
    console.error(error);
    $("#assistantStatus").textContent = error.message || t("assistantSendError");
  } finally {
    assistantBusy = false;
    submitButton.disabled = false;
  }
});

const EXAM_DIFFICULTY_KEYS = { easy: "examEasy", medium: "examMedium", hard: "examHard", deadly: "examDeadly" };
const EXAM_TYPE_KEYS = { mcq: "examTypeMcq", truefalse: "examTypeTrueFalse", fill: "examTypeFill", essay: "examTypeEssay" };

function setExamStatus(message) {
  $("#examStatus").textContent = message || "";
}

function setExamMode(active) {
  examMode = Boolean(active);
  $("#assistantNormalLayout").classList.toggle("hidden", examMode);
  $("#examPanel").classList.toggle("hidden", !examMode);
  const title = $("#assistantViewTitle");
  const desc = $("#assistantViewDesc");
  const label = $("#assistantExamToggleLabel");
  title.dataset.i18n = examMode ? "examModeTitle" : "personalAssistant";
  desc.dataset.i18n = examMode ? "examModeDesc" : "assistantDesc";
  label.dataset.i18n = examMode ? "examBack" : "exam";
  title.textContent = t(title.dataset.i18n);
  desc.textContent = t(desc.dataset.i18n);
  label.textContent = t(label.dataset.i18n);
  setExamStatus(examMode ? t("examReady") : "");
  if (examMode) {
    renderExam();
    loadExamSessions().catch(console.error);
  }
}

async function loadExamSessions() {
  if (!state.authenticated || !state.authToken) return;
  try {
    const result = await apiRequest("/api/exam/sessions", {
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    examHistory = Array.isArray(result.sessions) ? result.sessions : [];
    renderExamHistory();
  } catch (error) {
    console.error(error);
  }
}

function renderExamHistory() {
  const list = $("#examHistoryList");
  if (!list) return;
  $("#examClearHistory").disabled = examBusy || examHistory.length === 0;
  list.innerHTML = examHistory.length
    ? examHistory.map((item) => `
      <div class="exam-history-item">
        <button class="assistant-chat-button ${item.id === examSession?.id ? "active" : ""}" type="button" data-exam-session="${escapeHtml(item.id)}" ${examBusy ? "disabled" : ""}>${escapeHtml(item.title || t("exam"))}</button>
        <button class="assistant-delete-chat" type="button" data-delete-exam-session="${escapeHtml(item.id)}" aria-label="${t("examDelete")}" title="${t("examDelete")}" ${examBusy ? "disabled" : ""}>×</button>
        <small>${item.score === null || item.score === undefined ? t("examPending") : `${item.score}%`} · ${escapeHtml(new Date(item.createdAt).toLocaleDateString(state.lang === "ar" ? "ar-EG" : "en-US"))}</small>
      </div>
    `).join("")
    : `<p class="assistant-empty">${t("examNoHistory")}</p>`;
}

function examBubble(role, content, files = []) {
  const author = role === "assistant" ? t("nexoraName") : escapeHtml(state.user.profile.displayName || state.user.displayName);
  return `
    <article class="assistant-message ${role === "assistant" ? "assistant-message-bot" : "assistant-message-user"} exam-bubble">
      <strong>${author}</strong>
      <p>${escapeHtml(content || "")}</p>
      ${files.length ? `<small>${files.map((file) => escapeHtml(typeof file === "string" ? file : file.name)).join(" · ")}</small>` : ""}
    </article>`;
}

function examQuestionAnswered(question) {
  const answer = examAnswers[question.id];
  if (question.type === "fill" || question.type === "essay") return typeof answer === "string" && answer.trim().length > 0;
  return Number.isInteger(answer);
}

function updateExamAnswerCount() {
  const button = $("#examSubmitButton");
  if (!button || !examSession) return;
  const answered = examSession.questions.filter(examQuestionAnswered).length;
  button.textContent = `${t("examSubmit")} (${answered}/${examSession.questions.length})`;
}

function examQuestionsMarkup() {
  return (examSession?.questions || []).map((question, index) => {
    const type = question.type || "mcq";
    const savedAnswer = examAnswers[question.id];
    let answerMarkup;
    if (type === "fill") {
      answerMarkup = `<input class="exam-text-answer" type="text" data-exam-answer data-exam-type="fill" maxlength="500" placeholder="${t("examAnswerPh")}" value="${escapeHtml(typeof savedAnswer === "string" ? savedAnswer : "")}">`;
    } else if (type === "essay") {
      answerMarkup = `<textarea class="exam-text-answer" data-exam-answer data-exam-type="essay" rows="4" maxlength="4000" placeholder="${t("examEssayPh")}">${escapeHtml(typeof savedAnswer === "string" ? savedAnswer : "")}</textarea>`;
    } else {
      answerMarkup = `<div class="exam-options">
        ${(question.options || []).map((option, optionIndex) => `
          <label class="exam-option ${savedAnswer === optionIndex ? "selected" : ""}">
            <input type="radio" name="exam-question-${escapeHtml(String(question.id))}" value="${optionIndex}" data-exam-option ${savedAnswer === optionIndex ? "checked" : ""}>
            <span class="exam-option-letter">${String.fromCharCode(65 + optionIndex)}</span>
            <span>${escapeHtml(option)}</span>
          </label>
        `).join("")}
      </div>`;
    }
    return `
      <article class="exam-question" data-exam-question="${escapeHtml(String(question.id))}" data-exam-type="${escapeHtml(type)}">
        <h5><span>${index + 1}.</span> <span class="exam-type-badge">${t(EXAM_TYPE_KEYS[type] || "examTypeMcq")}</span> ${escapeHtml(question.text)}</h5>
        ${answerMarkup}
      </article>`;
  }).join("");
}

function examResultMarkup() {
  return (examResult?.results || []).map((item, index) => {
    const type = item.type || "mcq";
    const studentAnswer = item.response || (item.selectedIndex === null || item.selectedIndex === undefined ? "" : (item.options || [])[item.selectedIndex] || "");
    let details = "";
    if (type === "fill") {
      const correctAnswers = [item.answer, ...(item.acceptedAnswers || [])].filter(Boolean);
      details = `
        <p><strong>${t("examYourAnswer")}:</strong> ${studentAnswer ? escapeHtml(studentAnswer) : t("examNoAnswer")}</p>
        <p><strong>${t("examCorrectAnswer")}:</strong> ${escapeHtml(correctAnswers.join(" / "))}</p>`;
    } else if (type === "essay") {
      details = `
        <p><strong>${t("examYourAnswer")}:</strong> ${studentAnswer ? escapeHtml(studentAnswer) : t("examNoAnswer")}</p>
        ${item.answerKey ? `<p><strong>${t("examAnswerKey")}:</strong> ${escapeHtml(item.answerKey)}</p>` : ""}
        ${item.feedback ? `<p><strong>${t("examFeedback")}:</strong> ${escapeHtml(item.feedback)}</p>` : ""}`;
    } else {
      details = `
        <p><strong>${t("examYourAnswer")}:</strong> ${studentAnswer ? escapeHtml(studentAnswer) : t("examNoAnswer")}</p>
        ${item.correct ? "" : `<p><strong>${t("examCorrectAnswer")}:</strong> ${escapeHtml((item.options || [])[item.correctIndex] || "")}</p>`}`;
    }
    const badge = item.correct === true ? t("examCorrect") : item.correct === false ? t("examWrong") : `${Math.round((item.score || 0) * 100)}%`;
    const stateClass = item.correct === true ? "is-correct" : item.correct === false ? "is-wrong" : "is-essay";
    return `
      <article class="exam-review-item ${stateClass}">
        <h5><span>${index + 1}.</span> <span class="exam-type-badge">${t(EXAM_TYPE_KEYS[type] || "examTypeMcq")}</span> ${escapeHtml(item.text)} <span class="exam-review-badge">${badge}</span></h5>
        ${details}
        ${item.explanation ? `<p><strong>${t("examExplanation")}:</strong> ${escapeHtml(item.explanation)}</p>` : ""}
      </article>`;
  }).join("");
}

function renderExam() {
  const countInput = $("#examCount");
  if (!countInput) return;
  $("#examCountValue").textContent = countInput.value;
  const difficulty = $("#examComposer").querySelector('input[name="examDifficulty"]:checked')?.value || "easy";
  $$(".exam-difficulty-option").forEach((option) => {
    option.classList.toggle("active", option.querySelector("input")?.value === difficulty);
  });
  renderExamHistory();

  const viewport = $("#examMessages");
  if (!examSession) {
    viewport.innerHTML = `<p class="assistant-welcome">${t("examWelcome")}</p>`;
    return;
  }

  const difficultyLabel = t(EXAM_DIFFICULTY_KEYS[examSession.difficulty] || "examEasy");
  const meta = tf("examPaperMeta", { count: examSession.questions.length, difficulty: difficultyLabel });
  let markup = examBubble("user", examSession.instruction || t("examGenerate"), examSession.files || []);
  markup += examBubble("assistant", t("examGenerated"));

  if (examResult) {
    markup += `
      <section class="exam-result">
        <div class="exam-score-card">
          <strong>${examResult.score}%</strong>
          <span>${t("examScore")} · ${tf("examCorrectCount", { correct: examResult.correctCount, total: examResult.total })}</span>
        </div>
        <div class="exam-review">${examResultMarkup()}</div>
      </section>`;
  } else {
    markup += `
      <section class="exam-paper">
        <div class="exam-paper-head">
          <h4>${escapeHtml(examSession.title || t("exam"))}</h4>
          <p>${escapeHtml(meta)}</p>
        </div>
        <div class="exam-questions">${examQuestionsMarkup()}</div>
        <div class="exam-paper-actions">
          <button class="primary-button" id="examSubmitButton" type="button">${t("examSubmit")}</button>
        </div>
      </section>`;
  }
  viewport.innerHTML = markup;
  updateExamAnswerCount();
}

function resetExam() {
  examSession = null;
  examAnswers = {};
  examResult = null;
  $("#examMessage").value = "";
  clearSelectedFiles($("#examFiles"), $("#examFileNames"));
  $("#examCountValue").textContent = $("#examCount").value;
  setExamStatus("");
  renderExam();
}

$("#assistantExamToggle").addEventListener("click", () => setExamMode(!examMode));
$("#examBackButton").addEventListener("click", () => setExamMode(false));
$("#examNewButton").addEventListener("click", resetExam);
$("#examCount").addEventListener("input", (event) => { $("#examCountValue").textContent = event.target.value; });
$("#examComposer").querySelectorAll('input[name="examDifficulty"]').forEach((input) => {
  input.addEventListener("change", renderExam);
});
$("#examFiles").addEventListener("change", (event) => {
  renderFileChips(event.target, $("#examFileNames"));
});

$("#examFileNames").addEventListener("click", (event) => {
  const button = event.target.closest("[data-file-index]");
  if (!button) return;
  removeFileAt($("#examFiles"), $("#examFileNames"), Number(button.dataset.fileIndex));
  setExamStatus(t("fileRemoved"));
});

$("#examHistoryList").addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-exam-session]");
  if (deleteButton) {
    deleteExamSession(deleteButton.dataset.deleteExamSession);
    return;
  }
  const button = event.target.closest("[data-exam-session]");
  if (button) openExamSession(button.dataset.examSession);
});

$("#examClearHistory").addEventListener("click", async () => {
  if (examBusy || !examHistory.length || !confirm(t("examClearHistoryConfirm"))) return;
  examBusy = true;
  renderExamHistory();
  try {
    await apiRequest("/api/exam/sessions", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    examHistory = [];
    resetExam();
    setExamStatus(t("examHistoryDeleted"));
  } catch (error) {
    console.error(error);
    setExamStatus(error.message || t("assistantSendError"));
  } finally {
    examBusy = false;
    renderExamHistory();
  }
});

async function deleteExamSession(id) {
  if (examBusy || !confirm(t("examDeleteConfirm"))) return;
  examBusy = true;
  renderExamHistory();
  try {
    await apiRequest(`/api/exam/sessions/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    examHistory = examHistory.filter((item) => item.id !== id);
    if (examSession?.id === id) resetExam();
    else renderExamHistory();
    setExamStatus(t("examSessionDeleted"));
  } catch (error) {
    console.error(error);
    setExamStatus(error.message || t("assistantSendError"));
  } finally {
    examBusy = false;
    renderExamHistory();
  }
}

function handleExamAnswerInput(event) {
  if (!examSession || examResult) return;
  const field = event.target.closest("[data-exam-option], [data-exam-answer]");
  if (!field) return;
  const questionId = Number(field.closest("[data-exam-question]")?.dataset.examQuestion);
  if (!Number.isInteger(questionId)) return;
  examAnswers[questionId] = field.matches("input[data-exam-option]") ? Number(field.value) : field.value;
  const questionCard = field.closest(".exam-question");
  if (questionCard && field.matches("input[data-exam-option]")) {
    questionCard.querySelectorAll(".exam-option").forEach((option) => option.classList.toggle("selected", option.contains(field)));
  }
  updateExamAnswerCount();
}

$("#examMessages").addEventListener("input", handleExamAnswerInput);
$("#examMessages").addEventListener("change", handleExamAnswerInput);

$("#examMessages").addEventListener("click", (event) => {
  if (event.target.closest("#examSubmitButton")) submitExam();
});

async function openExamSession(id) {
  if (examBusy) return;
  setExamStatus(t("examLoading"));
  try {
    const result = await apiRequest(`/api/exam/sessions/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${state.authToken}` }
    });
    examSession = result.exam;
    examAnswers = {};
    examResult = result.exam.result || null;
    if (examResult) {
      (examResult.results || []).forEach((item) => {
        examAnswers[item.questionId] = item.response !== undefined ? item.response : item.selectedIndex;
      });
    }
    setExamStatus("");
    renderExam();
    $("#examMessages").scrollTop = $("#examMessages").scrollHeight;
  } catch (error) {
    console.error(error);
    setExamStatus(error.message || t("assistantSendError"));
  }
}

$("#examComposer").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (examBusy) return;
  if (!state.authenticated || !state.authToken) {
    setExamStatus(t("examNeedAuth"));
    return;
  }
  const form = event.currentTarget;
  const instruction = form.elements.message.value.trim();
  if (!instruction) {
    setExamStatus(t("examNeedInstruction"));
    form.elements.message.focus();
    return;
  }
  const files = [...$("#examFiles").files];
  const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (files.length !== 1) {
    setExamStatus(t("examNeedOneFile"));
    return;
  }
  if (files[0].size > 20 * 1024 * 1024) {
    setExamStatus(t("examFileLimit"));
    return;
  }
  if (!allowedTypes.includes(files[0].type)) {
    setExamStatus(t("assistantFileType"));
    return;
  }
  form.elements.message.value = "";
  clearSelectedFiles($("#examFiles"), $("#examFileNames"));
  const count = Number($("#examCount").value);
  if (!Number.isInteger(count) || count < 10 || count > 60) {
    setExamStatus(t("examCountRange"));
    return;
  }
  const difficulty = form.querySelector('input[name="examDifficulty"]:checked')?.value || "easy";

  examBusy = true;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  setExamStatus(t("examPreparing"));
  try {
    const encodedFiles = await Promise.all(files.map(async (file) => ({
      name: file.name,
      mimeType: file.type,
      data: await readAssistantFile(file)
    })));
    const result = await apiRequest("/api/exam/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ difficulty, count, instruction, language: state.lang, files: encodedFiles })
    });
    examSession = result.exam;
    examAnswers = {};
    examResult = null;
    setExamStatus("");
    renderExam();
    await loadExamSessions();
    $("#examMessages").scrollTop = $("#examMessages").scrollHeight;
  } catch (error) {
    console.error(error);
    setExamStatus(error.message || t("examNoQuestions"));
  } finally {
    examBusy = false;
    button.disabled = false;
  }
});

async function submitExam(options = {}) {
  if (examBusy || !examSession || examResult) return;
  if (!options.skipConfirm && !confirm(t("examConfirmSubmit"))) return;
  const answers = examSession.questions
    .filter((question) => examQuestionAnswered(question))
    .map((question) => {
      const answer = examAnswers[question.id];
      return question.type === "fill" || question.type === "essay"
        ? { questionId: question.id, answer: String(answer || "") }
        : { questionId: question.id, optionIndex: answer };
    });
  examBusy = true;
  setExamStatus(t("examCorrecting"));
  try {
    const result = await apiRequest("/api/exam/grade", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ examId: examSession.id, answers })
    });
    examResult = result.result;
    setExamStatus("");
    renderExam();
    await loadExamSessions();
    $("#examMessages").scrollTop = $("#examMessages").scrollHeight;
  } catch (error) {
    console.error(error);
    setExamStatus(error.message || t("assistantSendError"));
  } finally {
    examBusy = false;
  }
}

$("#voiceAttachmentFiles").addEventListener("change", (event) => {
  const files = [...event.target.files];
  const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (files.length > 3 || files.some((file) => !allowedTypes.includes(file.type)) || files.reduce((size, file) => size + file.size, 0) > 20 * 1024 * 1024) {
    $("#voiceAttachmentNames").textContent = t("assistantFileLimit");
    event.target.value = "";
    voicePendingFiles = [];
    return;
  }
  voicePendingFiles = files;
  $("#voiceAttachmentNames").textContent = files.map((file) => file.name).join(" • ");
});

function voiceFindGroup(name) {
  const needle = String(name || "").trim().toLowerCase();
  if (!needle) return null;
  return hub.groups.find((group) => String(group.name || "").toLowerCase() === needle)
    || hub.groups.find((group) => String(group.name || "").toLowerCase().includes(needle))
    || null;
}

function voiceHubAction(options) {
  const data = options && typeof options === "object" ? options : { action: String(options || "") };
  const action = String(data.action || "").trim();
  const title = String(data.title || "").trim().slice(0, 160);
  const body = String(data.body || "").trim().slice(0, 2000);
  const subject = String(data.subject || "").trim().slice(0, 80);
  const now = new Date().toISOString();

  if (action === "list") {
    voiceActionRegistry.navigate("hub_groups");
    return { ok: true, message: `Opened Student Hub with ${hub.groups.length} study group${hub.groups.length === 1 ? "" : "s"}.` };
  }
  if (!state.authenticated) return { ok: false, message: "Sign in to use Student Hub." };

  if (action === "create_group") {
    const name = title || subject;
    if (!name) return { ok: false, message: "Tell me the study group name." };
    const member = hubMemberIdentity();
    const id = hubUid();
    hub.groups.unshift(stampHubItem({
      id,
      name,
      subject,
      description: body,
      publicConsent: data.enabled === true,
      members: [{ ...member, progress: 0, joinedAt: now }],
      messages: [],
      createdAt: now
    }));
    if (!hub.joinedGroupIds.includes(id)) hub.joinedGroupIds.push(id);
    addHubPoints(20, t("createGroup"));
  } else if (action === "join_group") {
    const group = voiceFindGroup(data.group || title);
    if (!group) return { ok: false, message: "I could not find that study group. Ask me to list the groups first." };
    if (!hub.joinedGroupIds.includes(group.id)) {
      hub.joinedGroupIds.push(group.id);
      group.members = Array.isArray(group.members) ? group.members : [];
      group.members.push({ ...hubMemberIdentity(), progress: 0, joinedAt: now });
      addHubPoints(10, t("join"));
    }
  } else if (action === "send_group_message") {
    const group = voiceFindGroup(data.group || subject || title);
    if (!group) return { ok: false, message: "Which study group should I message? Say the group name." };
    if (!body) return { ok: false, message: "Tell me the message to send." };
    if (!hub.joinedGroupIds.includes(group.id)) {
      hub.joinedGroupIds.push(group.id);
      group.members = Array.isArray(group.members) ? group.members : [];
      group.members.push({ ...hubMemberIdentity(), progress: 0, joinedAt: now });
    }
    group.messages = Array.isArray(group.messages) ? group.messages : [];
    group.messages.push(stampHubChild({ id: hubUid(), body, createdAt: now }));
    group.messages = group.messages.slice(-200);
  } else if (action === "post_message") {
    if (!body) return { ok: false, message: "Tell me what to post." };
    hub.posts.unshift(stampHubItem({ id: hubUid(), title: title || body.slice(0, 60), body, image: "", likes: 0, replies: [], createdAt: now }));
    addHubPoints(15, t("createPost"));
  } else if (action === "ask_question") {
    if (!body) return { ok: false, message: "Tell me your question." };
    hub.questions.unshift(stampHubItem({ id: hubUid(), title: title || body.slice(0, 60), details: body, image: "", answers: [], createdAt: now }));
    addHubPoints(12, t("askQuestion"));
  } else if (action === "add_note") {
    if (!body) return { ok: false, message: "Tell me what the note should say." };
    hub.notes.unshift(stampHubItem({ id: hubUid(), title: title || body.slice(0, 60), subject, content: body, image: "", createdAt: now }));
    addHubPoints(10, t("createNote"));
  } else if (action === "add_resource") {
    const url = normalizeResourceUrl(data.url);
    if (!title) return { ok: false, message: "Tell me the resource title." };
    if (!subject) return { ok: false, message: "Tell me the subject for this resource." };
    if (!url) return { ok: false, message: "Give me a valid link for this resource." };
    if (!hub.subjects.includes(subject)) hub.subjects.push(subject);
    hub.resources.unshift(stampHubItem({ id: hubUid(), subject, title, url, createdAt: now }));
    addHubPoints(8, t("saveResource"));
  } else if (action === "toggle_consent") {
    const group = voiceFindGroup(data.group || title) || hub.groups.find((item) => (item.creatorId || state.accountId) === state.accountId) || hub.groups[0];
    if (!group) return { ok: false, message: "You have no study group to share yet." };
    const next = typeof data.enabled === "boolean" ? data.enabled : !group.publicConsent;
    group.publicConsent = next;
    saveHub();
    renderHubApp();
    return { ok: true, message: next ? "Group chat is now shared on your public QR profile." : "Group chat is now private." };
  } else {
    return { ok: false, message: "That Student Hub action is not available." };
  }

  saveHub();
  renderHubApp();
  setView("hub");
  return { ok: true, message: "Done in Student Hub." };
}

function voiceQrAction(action) {
  if (!state.authenticated) return { ok: false, message: "Sign in to use your student QR." };
  const value = String(action || "").trim().toLowerCase();
  if (value === "show") {
    setView("profile");
    $("#studentQrSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return { ok: true, message: publicQrUrl ? "Opened your student QR." : "Opened your QR section. It is still loading." };
  }
  if (value === "download") {
    const canvas = $("#qrCanvas");
    if (!publicQrUrl || !canvas || canvas.classList.contains("hidden") || !canvas.width) {
      return { ok: false, message: "Your QR image is not ready yet. Ask me to show it first." };
    }
    $("#qrDownload")?.click();
    return { ok: true, message: "Your QR image was downloaded." };
  }
  if (value === "copy") {
    if (!publicQrUrl) return { ok: false, message: "Your QR link is not ready yet. Ask me to show it first." };
    return copyQrUrl(publicQrUrl).then((copied) => ({
      ok: copied,
      message: copied ? "QR link copied." : "Could not copy the link automatically. It is visible in your profile."
    }));
  }
  if (value === "regenerate" || value === "revoke") {
    voicePendingConfirm = {
      message: t(value === "regenerate" ? "qrRegenerateConfirm" : "qrRevokeConfirm"),
      run: async () => {
        if (value === "regenerate") {
          const result = await apiRequest("/api/profile/public-link/regenerate", {
            method: "POST",
            headers: { Authorization: `Bearer ${state.authToken}` }
          });
          publicQrToken = result.token;
          publicQrUrl = result.url;
          localStorage.setItem(publicQrStorageKey(), publicQrToken);
          drawStudentQr(publicQrUrl);
          qrStatus(t("qrReady"));
          return "Your QR link was regenerated. The old link no longer works.";
        }
        await apiRequest("/api/profile/public-link", {
          method: "DELETE",
          headers: { Authorization: `Bearer ${state.authToken}` }
        });
        resetStudentQr();
        qrStatus(t("qrRevoked"));
        return "Your public QR link was revoked.";
      }
    };
    return { ok: true, confirmationRequired: true, message: `${voicePendingConfirm.message} Say yes or no.` };
  }
  return { ok: false, message: "That QR action is not available." };
}

const voiceActionRegistry = {
  navigate(requestedTarget) {
    const rawTarget = String(requestedTarget || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
    const target = {
      stay_school: "stay_in_school",
      school: "stay_in_school",
      hub: "student_hub",
      future: "future_map",
      assistant: "personal_assistant",
      inclusive: "inclusive_learning",
      voice_assistant: "voice",
      dashboard: "platforms",
      platform: "platforms"
    }[rawTarget] || rawTarget;
    const sectionTargets = {
      study_goals: ["school", "#sisGoalList"],
      weekly_planner: ["school", "#sisCalendar"],
      study_tasks: ["school", "#sisTaskList"],
      study_timer: ["school", "#sisTimerRing"],
      study_progress: ["school", "#sisWeeklyRing"],
      achievements: ["school", "#sisAchievementList"],
      hub_groups: ["hub", "#hubGroupList"],
      hub_posts: ["hub", "#hubPostList"],
      hub_questions: ["hub", "#hubQuestionList"],
      hub_notes: ["hub", "#hubNoteList"],
      hub_resources: ["hub", "#hubResourceList"],
      hub_rewards: ["hub", "#hubRewardList"],
      future_assessment: ["future", "#assessmentForm"],
      future_roadmap: ["future", "#roadmapList"],
      inclusive_settings: ["inclusive", "#incHighContrast"],
      inclusive_color_themes: ["inclusive", "#incColorThemes"]
    };

    const views = {
      platforms: "select",
      future_map: "future",
      stay_in_school: "school",
      student_hub: "hub",
      inclusive_learning: "inclusive",
      personal_assistant: "assistant"
      ,voice: "voice"
    };
    if (target === "home") {
      $("#home").classList.remove("hidden");
      $("#features").classList.remove("hidden");
      $("#platform").classList.add("hidden");
      $("#profilePage").classList.add("hidden");
      $("#about").classList.remove("hidden");
      return { ok: true, message: "Opened home." };
    }
    if (target === "profile") {
      if (!state.authenticated) return { ok: false, message: "Profile requires an authenticated account." };
      $("#accountProfileButton").click();
      return { ok: true, message: "Opened profile." };
    }
    if (target === "settings") {
      $("#settingsNavButton")?.click();
      return { ok: true, message: "Opened site settings." };
    }
    if (target === "exam") {
      setView("assistant");
      setExamMode(true);
      return { ok: true, message: "Opened the exam area. Attach a PDF or image to create an exam." };
    }
    if (target === "future_chat") {
      setView("future");
      $("#futureChatPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return { ok: true, message: "Opened the Future Map coach." };
    }
    if (views[target]) {
      setView(views[target]);
      return { ok: true, message: `Opened ${target}.` };
    }
    if (sectionTargets[target]) {
      const [view, selector] = sectionTargets[target];
      setView(view);
      $(selector)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return { ok: true, message: `Opened ${target}.` };
    }
    return { ok: false, message: "That navigation target is not available." };
  },
  set_theme(theme) {
    if (!["dark", "light"].includes(theme)) return { ok: false, message: "That theme is not available." };
    const isLight = document.body.classList.contains("light");
    if ((theme === "light") !== isLight) $("#themeToggle").click();
    return { ok: true, message: `Enabled ${theme} mode.` };
  },
  set_language(language) {
    if (!["ar", "en"].includes(language)) return { ok: false, message: "That language is not available." };
    if (state.lang !== language) $("#langToggle").click();
    return { ok: true, message: `Changed language to ${language}.` };
  },
  set_accessibility(options) {
    const settings = options && typeof options === "object" ? options : {};
    let changed = false;
    updateInclusive(() => {
      if (typeof settings.font_scale === "number" && Number.isFinite(settings.font_scale)) {
        inc.fontScale = settings.font_scale > 2 ? settings.font_scale / 100 : settings.font_scale;
        changed = true;
      }
      if (settings.font_action === "increase") { inc.fontScale += 0.05; changed = true; }
      if (settings.font_action === "decrease") { inc.fontScale -= 0.05; changed = true; }
      if (settings.font_action === "reset") { inc.fontScale = 1; changed = true; }
      ["high_contrast", "reading_mode", "dyslexia_mode"].forEach((key) => {
        if (typeof settings[key] !== "boolean") return;
        inc[{ high_contrast: "highContrast", reading_mode: "readingMode", dyslexia_mode: "dyslexiaMode" }[key]] = settings[key];
        changed = true;
      });
      if (["default", "protanopia", "deuteranopia", "tritanopia"].includes(settings.color_theme)) {
        inc.colorTheme = settings.color_theme;
        changed = true;
      }
    });
    return changed
      ? { ok: true, message: "Accessibility settings updated." }
      : { ok: false, message: "That accessibility setting is not available." };
  },
  manage_account(action) {
    if (action === "open_profile") return voiceActionRegistry.navigate("profile");
    if (action === "open_settings") return voiceActionRegistry.navigate("settings");
    if (action === "logout") {
      voicePendingLogout = true;
      voicePendingConfirm = {
        message: "Log out of NEXORA?",
        run: () => { logoutAccount(); return "You have been logged out."; }
      };
      return { ok: true, confirmationRequired: true, message: "Please confirm logout by saying yes or no." };
    }
    return { ok: false, message: "That account action is not available." };
  },
  hub_action(options) {
    return voiceHubAction(options);
  },
  qr_action(action) {
    return voiceQrAction(action);
  },
  future_chat(options) {
    const message = typeof options === "string" ? options : options?.message;
    return askFutureChat(message);
  },
  async assistant_chat(options) {
    const data = options && typeof options === "object" ? options : { action: "ask", message: options };
    const action = String(data.action || "ask");
    if (!state.authenticated || !state.authToken) return { ok: false, message: "Sign in to use the Personal Assistant." };
    if (action === "new_chat") {
      activeAssistantChatId = null;
      setView("assistant");
      renderAssistant();
      return { ok: true, message: "Started a new Personal Assistant chat." };
    }
    if (action === "clear_chats") {
      voicePendingConfirm = {
        message: t("deleteAllChatsConfirm"),
        run: async () => {
          await apiRequest("/api/assistant/chats", { method: "DELETE", headers: { Authorization: `Bearer ${state.authToken}` } });
          assistantChats = [];
          activeAssistantChatId = null;
          renderAssistant();
          return "All Personal Assistant chats were deleted.";
        }
      };
      return { ok: true, confirmationRequired: true, message: `${voicePendingConfirm.message} Say yes or no.` };
    }
    const message = String(data.message || "").trim().slice(0, 4000);
    if (!message) return { ok: false, message: "Tell me what to ask the Personal Assistant." };
    if (assistantBusy) return { ok: false, message: "The Personal Assistant is still answering your last question." };
    assistantBusy = true;
    $("#assistantStatus").textContent = t("assistantThinking");
    const button = $("#assistantForm")?.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      const chatId = activeAssistantChatId || voiceId();
      const result = await apiRequest("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
        body: JSON.stringify({ chatId, message, files: [] })
      });
      const index = assistantChats.findIndex((chat) => chat.id === result.chat.id);
      if (index >= 0) assistantChats[index] = result.chat;
      else assistantChats.unshift(result.chat);
      activeAssistantChatId = result.chat.id;
      setView("assistant");
      renderAssistant();
      $("#assistantStatus").textContent = t("assistantReady");
      return { ok: true, message: result.chat.messages[result.chat.messages.length - 1]?.content || "Answered." };
    } catch (error) {
      console.error(error);
      $("#assistantStatus").textContent = error.message || t("assistantSendError");
      return { ok: false, message: error.message || t("assistantSendError") };
    } finally {
      assistantBusy = false;
      if (button) button.disabled = false;
    }
  },
  async exam_action(options) {
    const data = options && typeof options === "object" ? options : { action: options };
    const action = String(data.action || "open");
    if (!state.authenticated) return { ok: false, message: "Sign in to use the exam area." };
    setView("assistant");
    setExamMode(true);
    if (action === "history") {
      await loadExamSessions().catch(console.error);
      return { ok: true, message: `Opened exam history with ${examHistory.length} saved exam${examHistory.length === 1 ? "" : "s"}.` };
    }
    if (action === "submit") {
      if (!examSession || examResult) return { ok: false, message: "There is no exam in progress to submit." };
      voicePendingConfirm = {
        message: t("examConfirmSubmit"),
        run: async () => {
          await submitExam({ skipConfirm: true });
          return "The exam was submitted.";
        }
      };
      return { ok: true, confirmationRequired: true, message: `${voicePendingConfirm.message} Say yes or no.` };
    }
    if (action === "new") {
      const instruction = String(data.instruction || "").trim().slice(0, 2000);
      if (instruction && $("#examComposer")?.elements.message) $("#examComposer").elements.message.value = instruction;
      if (["easy", "medium", "hard", "deadly"].includes(data.difficulty)) {
        const radio = $(`#examComposer input[name="examDifficulty"][value="${data.difficulty}"]`);
        if (radio) radio.checked = true;
      }
      const count = Number(data.count);
      if (Number.isInteger(count) && count >= 10 && count <= 60 && $("#examCount")) $("#examCount").value = String(count);
    }
    return { ok: true, message: "Opened the exam area. Attach one PDF or image and press Send to generate the exam; I cannot attach a file for you." };
  },
  study_action(options) {
    const data = options && typeof options === "object" ? options : { action: options };
    const action = String(data.action || "");
    if (!state.authenticated) return { ok: false, message: "Sign in to manage your study plan." };
    const title = String(data.title || "").trim().slice(0, 160);
    if (action === "add_goal") {
      if (!title) return { ok: false, message: "Tell me the study goal." };
      sis.goals.unshift({ id: sisUid(), title, dueDate: "", completed: false, createdAt: new Date().toISOString() });
    } else if (action === "add_task") {
      if (!title) return { ok: false, message: "Tell me the task." };
      sis.tasks.unshift({ id: sisUid(), title, priority: "Medium", deadline: new Date().toISOString().slice(0, 10), completed: false, createdAt: new Date().toISOString() });
    } else if (["start_timer", "pause_timer", "reset_timer"].includes(action)) {
      const buttonId = { start_timer: "#sisStartTimer", pause_timer: "#sisPauseTimer", reset_timer: "#sisResetTimer" }[action];
      $(buttonId)?.click();
      setView("school");
      return { ok: true, message: `Study timer action completed: ${action.replace("_", " ")}.` };
    } else {
      return { ok: false, message: "That study action is not available." };
    }
    saveSis();
    renderSchoolApp();
    setView("school");
    return { ok: true, message: `Added to your study plan: ${title}.` };
  },
  read_aloud(options) {
    const data = options && typeof options === "object" ? options : { action: "read", text: options };
    if (data.action === "stop" || data.action === "stop_reading") {
      stopTtsAudio();
      return { ok: true, message: "Stopped reading aloud." };
    }
    const text = String(data.text || "").trim().slice(0, TTS_MAX_CHARS);
    if (!text) return { ok: false, message: "Tell me what to read aloud." };
    void speakText(text);
    return { ok: true, message: "Reading the text aloud now." };
  }
};

function voiceExecuteRecognizedNavigation(text) {
  const normalized = String(text || "").toLowerCase().trim();
  if (!normalized || normalized === voiceLastNavigationText) return;
  if (voiceExecuteLocalCommand(normalized)) return;
  if (/(غير|بدل|حول|غيّر|change|switch|set).*(اللغة|لغة الموقع|language).*(الإنجليزية|انجليزي|english)/i.test(normalized)) {
    voiceActionRegistry.set_language("en");
    return;
  }
  if (/(غير|بدل|حول|غيّر|change|switch|set).*(اللغة|لغة الموقع|language).*(العربية|عربي|arabic)/i.test(normalized)) {
    voiceActionRegistry.set_language("ar");
    return;
  }
  if (/(الوضع|الثيم|theme|mode).*(الفاتح|فاتح|light)/i.test(normalized)) {
    voiceActionRegistry.set_theme("light");
    return;
  }
  if (/(الوضع|الثيم|theme|mode).*(الداكن|داكن|dark)/i.test(normalized)) {
    voiceActionRegistry.set_theme("dark");
    return;
  }
  const matches = [
    [/مركز الطلاب|منصة مركز الطلاب|الطلاب|student hub/, "student_hub"],
    [/خريطة المستقبل|خريطة المستقل|منصة خريطة المستقبل|future map/, "future_map"],
    [/البقاء في المدرسة|ابقى في المدرسة|ابقي في المدرسة|منصة البقاء في المدرسة|البقاء|stay in school/, "stay_in_school"],
    [/التعلم الشامل|inclusive learning/, "inclusive_learning"],
    [/الأهداف|هدف المذاكرة|study goals|goals/, "study_goals"],
    [/المخطط الأسبوعي|الجدول الأسبوعي|weekly planner|planner/, "weekly_planner"],
    [/المهام|المهام اليومية|study tasks|daily tasks|tasks/, "study_tasks"],
    [/المؤقت|تايمر|study timer|timer/, "study_timer"],
    [/التقدم|progress/, "study_progress"],
    [/الإنجازات|achievements/, "achievements"],
    [/المجموعات|جروبات|groups/, "hub_groups"],
    [/المنشورات|البوستات|posts/, "hub_posts"],
    [/الأسئلة|الأسئلة والأجوبة|questions/, "hub_questions"],
    [/الملاحظات|notes/, "hub_notes"],
    [/المصادر|resources/, "hub_resources"],
    [/التسهيلات|إعدادات الوصول|accessibility settings/, "inclusive_settings"],
    [/عمى الألوان|color themes/, "inclusive_color_themes"],
    [/المساعد الشخصي|personal assistant/, "personal_assistant"],
    [/تفاصيل الحساب|بيانات الحساب|الملف الشخصي|profile|account details/, "profile"],
    [/الصفحة الرئيسية|الرئيسية|home/, "home"]
  ];
  const match = matches.find(([pattern]) => pattern.test(normalized));
  const isNavigation = /(افتح|ادخل|روح|انتقل|ودينى|وديني|خلينى|خليني|ورينى|وريني|show|open|go to|take me|enter|view)/i.test(normalized);
  if (!match || !isNavigation) return;
  voiceLastNavigationText = normalized;
  const result = voiceActionRegistry.navigate(match[1]);
  voiceNavigationPending = result.ok;
}

// A local command path makes controls work even when the live model does not
// issue a function call.  Keep this deliberately separate from model output.
function voiceExecuteLocalCommand(text) {
  const has = (...terms) => terms.some((term) => text.includes(term));
  const navigationIntent = has("افتح", "ادخل", "روح", "انتقل", "وديني", "خليني", "وريني", "open", "go to", "take me", "show", "enter");
  const targetMap = [
    [["مركز الطلاب", "الطلاب", "student hub"], "student_hub"],
    [["خريطة المستقبل", "future map"], "future_map"],
    [["ابقى في المدرسة", "البقاء في المدرسة", "stay in school"], "stay_in_school"],
    [["التعلم الشامل", "تعلم شامل", "inclusive learning"], "inclusive_learning"],
    [["المساعد الشخصي", "personal assistant"], "personal_assistant"],
    [["المساعد الصوتي", "voice assistant"], "voice"],
    [["الملف الشخصي", "تفاصيل الحساب", "الحساب", "profile", "account"], "profile"],
    [["الرئيسية", "home"], "home"],
    [["المنصات", "لوحة التحكم", "platforms", "dashboard"], "platforms"],
    [["الأهداف", "study goals", "goals"], "study_goals"],
    [["المخطط الأسبوعي", "الجدول الأسبوعي", "weekly planner", "planner"], "weekly_planner"],
    [["المهام", "tasks", "daily tasks"], "study_tasks"],
    [["المؤقت", "تايمر", "timer"], "study_timer"],
    [["التقدم", "progress"], "study_progress"],
    [["الإنجازات", "achievements"], "achievements"],
    [["المجموعات", "groups"], "hub_groups"],
    [["المنشورات", "posts"], "hub_posts"],
    [["الأسئلة", "questions"], "hub_questions"],
    [["الملاحظات", "notes"], "hub_notes"],
    [["المصادر", "resources"], "hub_resources"],
    [["التقييم", "assessment"], "future_assessment"],
    [["الخطة", "roadmap"], "future_roadmap"],
    [["إعدادات الوصول", "تسهيلات", "accessibility settings"], "inclusive_settings"],
    [["عمى الألوان", "color theme", "color themes"], "inclusive_color_themes"]
  ];
  if (navigationIntent) {
    const target = targetMap.find(([terms]) => has(...terms))?.[1];
    if (target) {
      voiceLastNavigationText = text;
      const result = voiceActionRegistry.navigate(target);
      voiceNavigationPending = result.ok;
      return result.ok;
    }
  }

  const markHandled = () => { voiceLastNavigationText = text; return true; };
  const after = (pattern) => {
    const match = text.match(pattern);
    return match ? String(match[1] || "").trim() : "";
  };

  if (/(اقرألي|اقرأ|read aloud|read this|speak this)/i.test(text)) {
    const content = after(/(?:اقرألي|اقرأ|read aloud|read this|speak this)\s*[:،,]?\s*(.+)$/i);
    if (content) {
      voiceActionRegistry.read_aloud({ action: "read", text: content });
      return markHandled();
    }
  }
  if (/(stop reading|وقف القراءة|اوقف القراءة)/i.test(text)) {
    voiceActionRegistry.read_aloud({ action: "stop" });
    return markHandled();
  }
  if (/(نسخ|انسخ|copy).*(رابط|link|qr)/i.test(text) || /(qr|كيو آر).*(نسخ|انسخ|copy)/i.test(text)) {
    void voiceActionRegistry.qr_action("copy");
    return markHandled();
  }
  if (/(نزّل|نزل|download).*(qr|صورة)/i.test(text) || /(qr|كيو آر).*(نزّل|نزل|download)/i.test(text)) {
    void voiceActionRegistry.qr_action("download");
    return markHandled();
  }
  if (/(regenerate|اعمل رابط جديد|جدد الرابط|جديد.*رابط)/i.test(text)) {
    void voiceActionRegistry.qr_action("regenerate");
    return markHandled();
  }
  if (/(revoke|الغي الرابط|إلغاء الرابط|امسح الرابط)/i.test(text)) {
    void voiceActionRegistry.qr_action("revoke");
    return markHandled();
  }
  if (/(وريني|اعرض|show).*(qr|كيو آر)/i.test(text)) {
    void voiceActionRegistry.qr_action("show");
    return markHandled();
  }
  if (/(اسأل|سؤال|ask).*(خريطة المستقبل|المدرب|future coach|future map)/i.test(text)
    || /(خريطة المستقبل|future map).*(اسأل|سؤال|ask)/i.test(text)) {
    const question = after(/(?:اسأل|سؤال|ask).*(?:خريطة المستقبل|المدرب|future coach|future map)\s*[:،,]?\s*(.+)$/i) || text;
    void voiceActionRegistry.future_chat({ message: question });
    return markHandled();
  }
  if (/(سجل خروج|تسجيل الخروج|log\s*out)/i.test(text)) {
    voiceActionRegistry.manage_account("logout");
    return markHandled();
  }

  const changeIntent = has("غير", "بدل", "حول", "اضبط", "كبر", "صغر", "change", "switch", "set", "increase", "decrease");
  if (!changeIntent) return false;
  if (has("اللغة", "language")) {
    if (has("انجليزي", "الإنجليزية", "english")) return voiceActionRegistry.set_language("en").ok;
    if (has("عربي", "العربية", "arabic")) return voiceActionRegistry.set_language("ar").ok;
  }
  if (has("الثيم", "المظهر", "الوضع", "theme", "mode")) {
    if (has("فاتح", "light")) return voiceActionRegistry.set_theme("light").ok;
    if (has("داكن", "dark")) return voiceActionRegistry.set_theme("dark").ok;
  }
  if (has("الخط", "font", "text size")) {
    const fontAction = has("كبر", "زيادة", "increase", "larger") ? "increase" : has("صغر", "تقليل", "decrease", "smaller") ? "decrease" : has("إعادة", "reset") ? "reset" : null;
    const percent = text.match(/(\d{2,3})\s*%?/);
    return voiceActionRegistry.set_accessibility({ font_action: fontAction, font_scale: percent ? Number(percent[1]) / 100 : undefined }).ok;
  }
  if (has("التباين", "contrast")) return voiceActionRegistry.set_accessibility({ high_contrast: has("شغل", "فعل", "on", "enable") && !has("اقفل", "off", "disable") }).ok;
  if (has("وضع القراءة", "reading mode")) return voiceActionRegistry.set_accessibility({ reading_mode: !has("اقفل", "off", "disable") }).ok;
  if (has("عسر القراءة", "dyslexia")) return voiceActionRegistry.set_accessibility({ dyslexia_mode: !has("اقفل", "off", "disable") }).ok;
  if (has("عمى الألوان", "color theme", "color blind")) {
    const colorTheme = has("protanopia", "بروتانوبيا") ? "protanopia" : has("deuteranopia", "ديوترانوبيا") ? "deuteranopia" : has("tritanopia", "تريتانوبيا") ? "tritanopia" : "default";
    return voiceActionRegistry.set_accessibility({ color_theme: colorTheme }).ok;
  }
  return false;
}

function voiceHandleLogoutConfirmation(text) {
  const normalized = String(text || "").toLowerCase().trim();
  const yes = /(نعم|ايوه|أيوه|موافق|نفذ|yes|yeah|confirm|okay|ok)/i.test(normalized);
  const no = /(لا|لأ|الغى|إلغاء|no|cancel)/i.test(normalized);

  // Generic yes/no confirmation for QR regenerate/revoke, chat deletion and
  // exam submission. The model already received confirmationRequired, so the
  // result is reported to the user locally after they answer.
  if (voicePendingConfirm) {
    if (!yes && !no) return true;
    const pending = voicePendingConfirm;
    voicePendingConfirm = null;
    voicePendingLogout = false;
    if (no) {
      hubToast(t("voiceActionCancelled"));
      voiceAppendTranscript("assistant", t("voiceActionCancelled"));
      return true;
    }
    Promise.resolve()
      .then(() => pending.run())
      .then((message) => {
        if (!message) return;
        hubToast(message);
        voiceAppendTranscript("assistant", message);
        void speakText(message);
      })
      .catch((error) => {
        console.error(error);
        const message = error.message || t("voiceActionFailed");
        hubToast(message);
        voiceAppendTranscript("assistant", message);
      });
    return true;
  }

  if (!voicePendingLogout) return false;
  if (yes) {
    voicePendingLogout = false;
    logoutAccount();
  } else if (no) {
    voicePendingLogout = false;
  }
  return true;
}

function voiceId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function voiceSetState(stateName, message = "") {
  const stateNode = $("#voiceState");
  const label = $("#voiceStateLabel");
  if (!stateNode || !label) return;
  stateNode.dataset.state = stateName;
  label.textContent = message || ({
    ready: t("voiceReady"),
    listening: t("voiceListening"),
    processing: t("voiceProcessing"),
    speaking: t("voiceSpeaking"),
    disconnected: t("voiceDisconnected"),
    error: t("voiceConnectionError"),
    connecting: t("voiceConnecting")
  }[stateName] || t("voiceReady"));
}

function voiceRenderTranscript() {
  const node = $("#voiceTranscript");
  if (!node) return;
  node.innerHTML = voiceSessionMessages.length
    ? voiceSessionMessages.map((message) => `<article class="voice-message ${message.role === "assistant" ? "voice-message-assistant" : "voice-message-user"}"><strong>${message.role === "assistant" ? "NEXORA" : escapeHtml(state.user.profile.displayName || state.user.displayName)}</strong><p>${escapeHtml(message.content)}</p></article>`).join("")
    : `<p class="assistant-welcome">${t("voiceReady")}</p>`;
  node.scrollTop = node.scrollHeight;
}

function voiceAppendTranscript(role, text) {
  const content = String(text || "").trim();
  if (!content) return;
  const last = voiceSessionMessages[voiceSessionMessages.length - 1];
  if (last?.role === role && !last.final) last.content = `${last.content}${/\s$/.test(last.content) || /^[،.!؟?,:;]/.test(content) ? "" : " "}${content}`;
  else voiceSessionMessages.push({ role, content, createdAt: new Date().toISOString(), final: false });
  voiceRenderTranscript();
}

async function voiceSendPendingFiles() {
  if (!voicePendingFiles.length || voiceSocket?.readyState !== WebSocket.OPEN) return;
  const parts = [{ text: "The user attached these files. Do not answer yet; wait for the user's spoken question about them." }];
  for (const file of voicePendingFiles) {
    parts.push({ inlineData: { mimeType: file.type, data: await readAssistantFile(file) } });
  }
  voiceSocket.send(JSON.stringify({
    clientContent: {
      turns: [{ role: "user", parts }],
      turnComplete: false
    }
  }));
  voiceAppendTranscript("user", `Attached: ${voicePendingFiles.map((file) => file.name).join(", ")}`);
  voicePendingFiles = [];
  $("#voiceAttachmentFiles").value = "";
}

function voiceCommitTranscripts() {
  voiceSessionMessages.forEach((message) => { delete message.final; });
}

function voiceStopPlayback() {
  voiceOutputSources.forEach((source) => {
    try { source.stop(); } catch {}
  });
  voiceOutputSources = [];
  voiceNextAudioTime = voiceAudioContext?.currentTime || 0;
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function playVoiceAudio(base64) {
  if (!voiceAudioContext) return;
  const bytes = base64ToBytes(base64);
  const samples = new Int16Array(bytes.buffer);
  const buffer = voiceAudioContext.createBuffer(1, samples.length, 24000);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) channel[index] = samples[index] / 32768;
  const source = voiceAudioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(voiceAudioContext.destination);
  const startAt = Math.max(voiceAudioContext.currentTime, voiceNextAudioTime);
  source.start(startAt);
  voiceNextAudioTime = startAt + buffer.duration;
  voiceOutputSources.push(source);
  source.onended = () => { voiceOutputSources = voiceOutputSources.filter((item) => item !== source); };
  voiceSetState("speaking");
}

function downsampleTo16BitPcm(input, inputRate) {
  const ratio = inputRate / 16000;
  const outputLength = Math.round(input.length / ratio);
  const output = new Int16Array(outputLength);
  for (let index = 0; index < outputLength; index += 1) {
    const sourceIndex = Math.min(input.length - 1, Math.round(index * ratio));
    const sample = Math.max(-1, Math.min(1, input[sourceIndex]));
    output[index] = sample < 0 ? sample * 32768 : sample * 32767;
  }
  return output;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

async function startVoiceCapture() {
  voiceInputStream = voicePreparedStream || await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  voicePreparedStream = null;
  voiceInputContext = voiceAudioContext || new AudioContext();
  await voiceInputContext.resume();
  voiceInputSource = voiceInputContext.createMediaStreamSource(voiceInputStream);
  voiceInputProcessor = voiceInputContext.createScriptProcessor(4096, 1, 1);
  voiceInputProcessor.onaudioprocess = (event) => {
    if (voiceMuted || !voiceSetupComplete || voiceSocket?.readyState !== WebSocket.OPEN) return;
    const pcm = downsampleTo16BitPcm(event.inputBuffer.getChannelData(0), voiceInputContext.sampleRate);
    voiceSocket.send(JSON.stringify({ realtimeInput: { audio: { data: bytesToBase64(new Uint8Array(pcm.buffer)), mimeType: "audio/pcm;rate=16000" } } }));
  };
  voiceInputSource.connect(voiceInputProcessor);
  voiceInputProcessor.connect(voiceInputContext.destination);
}

function stopVoiceCapture() {
  if (voiceInputProcessor) voiceInputProcessor.disconnect();
  if (voiceInputSource) voiceInputSource.disconnect();
  voiceInputStream?.getTracks().forEach((track) => track.stop());
  voicePreparedStream?.getTracks().forEach((track) => track.stop());
  voicePreparedStream = null;
  voiceInputProcessor = null;
  voiceInputSource = null;
  voiceInputStream = null;
  voiceInputContext = null;
}

async function voiceSendToolResponse(toolCall) {
  if (voiceSocket?.readyState !== WebSocket.OPEN) return;
  const functionResponses = [];
  for (const call of toolCall.functionCalls || []) {
    const action = voiceActionRegistry[call.name];
    const args = call.args || {};
    const argument = call.name === "navigate" ? args.target
      : call.name === "set_theme" ? args.theme
      : call.name === "set_language" ? args.language
      : ["manage_account", "qr_action"].includes(call.name) ? args.action
      : args;
    let result;
    try {
      result = action ? await action(argument) : { ok: false, message: "Unknown action." };
    } catch (error) {
      console.error("Voice action failed:", call.name, error);
      result = { ok: false, message: error.message || "That action could not be completed." };
    }
    if (call.name === "navigate" && result?.ok) {
      voiceLastNavigationText = String(args.target || "");
      voiceNavigationPending = true;
    }
    functionResponses.push({ name: call.name, id: call.id, response: { result } });
  }
  if (voiceSocket?.readyState === WebSocket.OPEN) {
    voiceSocket.send(JSON.stringify({ toolResponse: { functionResponses } }));
  }
}

function handleVoiceMessage(response) {
  if (response.error) {
    const message = String(response.error.message || response.error.status || t("voiceConnectionError"));
    console.error("Gemini Live connection error:", response.error);
    failVoiceSession(message);
    return;
  }
  if (response.setupComplete) {
    clearTimeout(voiceConnectionTimeout);
    voiceConnectionTimeout = null;
    voiceConnecting = false;
    voiceSetupComplete = true;
    voiceSetState("listening");
    // Attachments must be sent only after the setup handshake completes.
    void voiceSendPendingFiles().catch((error) => console.error(error));
    return;
  }
  if (response.toolCall) {
    voiceSetState("processing");
    void voiceSendToolResponse(response.toolCall).catch((error) => console.error(error));
  }
  const content = response.serverContent;
  if (!content) return;
  if (content.interrupted) voiceStopPlayback();
  content.modelTurn?.parts?.forEach((part) => {
    if (part.inlineData?.data) playVoiceAudio(part.inlineData.data);
  });
  if (content.inputTranscription?.text) {
    voiceAppendTranscript("user", content.inputTranscription.text);
    voiceHandleLogoutConfirmation(content.inputTranscription.text);
    voiceExecuteRecognizedNavigation(content.inputTranscription.text);
  }
  if (content.outputTranscription?.text) {
    const outputText = content.outputTranscription.text;
    if (voiceNavigationPending && /(unavailable|can't|cannot|unable|sorry|غير متاح|غير متوفر|مش قادر|خطأ فني|آسف|اعتذر)/i.test(outputText)) {
      voiceStopPlayback();
      voiceAppendTranscript("assistant", state.lang === "ar" ? "تم فتح المنصة المطلوبة." : "The requested platform is now open.");
      voiceSetState("listening");
    } else {
      voiceAppendTranscript("assistant", outputText);
    }
  }
  if (content.turnComplete) {
    voiceLastNavigationText = "";
    voiceNavigationPending = false;
    voiceCommitTranscripts();
    if (!voiceOutputSources.length) voiceSetState("listening");
  }
}

function failVoiceSession(message = t("voiceConnectionError")) {
  clearTimeout(voiceConnectionTimeout);
  voiceConnectionTimeout = null;
  voiceConnecting = false;
  voiceSetupComplete = false;
  stopVoiceCapture();
  voiceStopPlayback();
  if (voiceSocket) {
    voiceSocket.onclose = null;
    voiceSocket.onerror = null;
    voiceSocket.close();
    voiceSocket = null;
  }
  $("#voiceStartConversation").disabled = false;
  $("#voiceStopConversation").disabled = true;
  $("#voiceReconnect").disabled = !state.authenticated;
  $("#voiceMuteConversation").disabled = true;
  voiceSetState("error", message);
}

async function connectVoiceSession() {
  if (voiceConnecting || !state.authenticated) return;
  voiceConnecting = true;
  voiceSetState("connecting");
  const connectionController = new AbortController();
  voiceConnectionTimeout = setTimeout(() => {
    if (!voiceConnecting) return;
    connectionController.abort();
    failVoiceSession(t("voiceConnectionError"));
  }, 20_000);
  let preparedMicrophoneStream = null;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error(t("voicePermission"));
    const tokenPromise = apiRequest("/api/voice/token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
      body: JSON.stringify({ language: state.lang }),
      signal: connectionController.signal
    });
    const audioPromise = (async () => {
      if (!voiceAudioContext || voiceAudioContext.state === "closed") voiceAudioContext = new AudioContext();
      await voiceAudioContext.resume();
    })();
    const microphonePromise = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }).then((stream) => {
      preparedMicrophoneStream = stream;
      return stream;
    });
    const [tokenResult, preparedStream] = await Promise.all([tokenPromise, microphonePromise, audioPromise]).then(([token, stream]) => [token, stream]);
    voicePreparedStream = preparedStream;
    voiceSessionStartedAt = new Date().toISOString();
    voiceSocket = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(tokenResult.token)}`);
    voiceSocket.onopen = async () => {
      voiceSocket.send(JSON.stringify({
        setup: {
          model: `models/${tokenResult.model}`,
          generationConfig: {
            responseModalities: ["AUDIO"],
            temperature: 0.75,
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } } }
          },
          systemInstruction: { parts: [{ text: tokenResult.systemInstruction }] },
          inputAudioTranscription: {
            mode: "SMART",
            languageCodes: [state.lang === "ar" ? "ar-EG" : "en-US"]
          },
          outputAudioTranscription: { mode: "SMART" },
          tools: [{ functionDeclarations: tokenResult.actionDeclarations }]
        }
      }));
      try {
        await startVoiceCapture();
        $("#voiceMuteConversation").disabled = false;
      } catch (error) {
        failVoiceSession(error.message || t("voicePermission"));
      }
    };
    voiceSocket.onmessage = (event) => {
      Promise.resolve(typeof event.data === "string" ? event.data : event.data.text())
        .then((text) => handleVoiceMessage(JSON.parse(text)))
        .catch((error) => console.error("Invalid Voice Assistant response:", error));
    };
    voiceSocket.onerror = () => {
      failVoiceSession(t("voiceConnectionError"));
    };
    voiceSocket.onclose = (event) => {
      const hadSetup = voiceSetupComplete;
      clearTimeout(voiceConnectionTimeout);
      voiceConnectionTimeout = null;
      stopVoiceCapture();
      voiceSetupComplete = false;
      voiceConnecting = false;
      if (!hadSetup) console.warn("Gemini Live closed before setup:", event.code, event.reason || "no reason");
      if (voiceSessionMessages.length) saveVoiceConversation().catch((error) => console.error(error));
      voiceSocket = null;
      if (!hadSetup) failVoiceSession(t("voiceConnectionError"));
    };
    $("#voiceStartConversation").disabled = true;
    $("#voiceStopConversation").disabled = false;
    $("#voiceReconnect").disabled = true;
  } catch (error) {
    preparedMicrophoneStream?.getTracks().forEach((track) => track.stop());
    failVoiceSession(connectionController.signal.aborted ? t("voiceConnectionError") : (error.message || t("voiceConnectionError")));
  } finally {
    if (!voiceSocket) voiceConnecting = false;
  }
}

async function saveVoiceConversation() {
  if (!state.authenticated || !voiceSessionMessages.length || !voiceSessionStartedAt) return;
  const id = activeVoiceConversationId || voiceId();
  const firstUserMessage = voiceSessionMessages.find((message) => message.role === "user");
  const conversation = {
    id,
    title: (firstUserMessage?.content || t("voiceNew")).slice(0, 120),
    messages: voiceSessionMessages.map(({ role, content, createdAt }) => ({ role, content, createdAt }))
  };
  const result = await apiRequest("/api/voice/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.authToken}` },
    body: JSON.stringify(conversation)
  });
  const index = voiceConversations.findIndex((item) => item.id === id);
  if (index >= 0) voiceConversations[index] = result.conversation;
  else voiceConversations.unshift(result.conversation);
  activeVoiceConversationId = id;
  renderVoice();
}

function stopVoiceSession(save = true) {
  clearTimeout(voiceConnectionTimeout);
  voiceConnectionTimeout = null;
  voiceConnecting = false;
  voiceSetupComplete = false;
  stopVoiceCapture();
  voiceStopPlayback();
  if (voiceSocket) {
    voiceSocket.onclose = null;
    voiceSocket.close();
    voiceSocket = null;
  }
  if (save) saveVoiceConversation().catch((error) => console.error(error));
  voicePendingFiles = [];
  const attachmentInput = $("#voiceAttachmentFiles");
  if (attachmentInput) attachmentInput.value = "";
  const attachmentNames = $("#voiceAttachmentNames");
  if (attachmentNames) attachmentNames.textContent = "";
  voiceSetState("ready");
  $("#voiceStartConversation").disabled = false;
  $("#voiceStopConversation").disabled = true;
  $("#voiceReconnect").disabled = !state.authenticated;
  voiceMuted = false;
  $("#voiceMuteConversation").textContent = t("voiceMute");
  $("#voiceMuteConversation").disabled = true;
}

function restartVoiceSession() {
  if (!voiceSocket) return;
  stopVoiceSession(true);
  setTimeout(() => connectVoiceSession(), 0);
}

async function loadVoiceConversations() {
  try {
    const result = await apiRequest("/api/voice/conversations", { headers: { Authorization: `Bearer ${state.authToken}` } });
    voiceConversations = Array.isArray(result.conversations) ? result.conversations : [];
    activeVoiceConversationId = voiceConversations[0]?.id || null;
    renderVoice();
  } catch (error) {
    console.error(error);
  }
}

function renderVoice() {
  const list = $("#voiceConversationList");
  if (!list) return;
  list.innerHTML = voiceConversations.length
    ? [...voiceConversations].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).map((conversation) => `<div class="voice-history-item"><button class="voice-history-button ${conversation.id === activeVoiceConversationId ? "active" : ""}" type="button" data-voice-conversation="${escapeHtml(conversation.id)}"><span>${escapeHtml(conversation.title)}</span><small>${escapeHtml(new Date(conversation.updatedAt).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US"))}</small></button><button class="voice-delete-button" type="button" data-delete-voice="${escapeHtml(conversation.id)}" aria-label="${t("delete")}" title="${t("delete")}">×</button></div>`).join("")
    : `<p class="assistant-empty">${t("voiceNoConversations")}</p>`;
  const active = voiceConversations.find((conversation) => conversation.id === activeVoiceConversationId);
  if (!voiceSocket && active && !voiceSessionMessages.length) {
    voiceSessionMessages = active.messages.map((message) => ({ ...message }));
    voiceRenderTranscript();
  }
  voiceSetState($("#voiceState")?.dataset.state || "ready");
}

$("#voiceStartConversation").addEventListener("click", () => {
  activeVoiceConversationId = null;
  voiceSessionMessages = [];
  voiceRenderTranscript();
  connectVoiceSession();
});
$("#voiceOrb").addEventListener("click", () => {
  if (voiceSocket || voiceConnecting) return;
  connectVoiceSession();
});
$("#voiceMuteConversation").addEventListener("click", () => {
  voiceMuted = !voiceMuted;
  if (voiceInputStream) voiceInputStream.getAudioTracks().forEach((track) => { track.enabled = !voiceMuted; });
  $("#voiceMuteConversation").textContent = t(voiceMuted ? "voiceUnmute" : "voiceMute");
});
$("#voiceStopConversation").addEventListener("click", () => stopVoiceSession(true));
$("#voiceReconnect").addEventListener("click", () => connectVoiceSession());
$("#voiceNewConversation").addEventListener("click", () => {
  stopVoiceSession(false);
  activeVoiceConversationId = null;
  voiceSessionMessages = [];
  voiceRenderTranscript();
});
$("#voiceConversationList").addEventListener("click", async (event) => {
  const deleteButton = event.target.closest("[data-delete-voice]");
  if (deleteButton) {
    if (!confirm(t("voiceDeleteConfirm"))) return;
    await apiRequest(`/api/voice/conversations/${encodeURIComponent(deleteButton.dataset.deleteVoice)}`, { method: "DELETE", headers: { Authorization: `Bearer ${state.authToken}` } });
    voiceConversations = voiceConversations.filter((conversation) => conversation.id !== deleteButton.dataset.deleteVoice);
    activeVoiceConversationId = voiceConversations[0]?.id || null;
    voiceSessionMessages = [];
    renderVoice();
    return;
  }
  const button = event.target.closest("[data-voice-conversation]");
  if (!button || voiceSocket) return;
  activeVoiceConversationId = button.dataset.voiceConversation;
  voiceSessionMessages = voiceConversations.find((conversation) => conversation.id === activeVoiceConversationId)?.messages.map((message) => ({ ...message })) || [];
  voiceRenderTranscript();
  renderVoice();
});
$("#voiceClearConversations").addEventListener("click", async () => {
  if (!voiceConversations.length || !confirm(t("voiceClearConfirm"))) return;
  await apiRequest("/api/voice/conversations", { method: "DELETE", headers: { Authorization: `Bearer ${state.authToken}` } });
  voiceConversations = [];
  activeVoiceConversationId = null;
  voiceSessionMessages = [];
  renderVoice();
});

// Any selected text is read aloud immediately — no icon or extra click needed.
document.addEventListener("selectionchange", scheduleSelectionRead);
document.addEventListener("mouseup", scheduleSelectionRead);
document.addEventListener("keyup", (event) => {
  if (event.key === "Escape") stopTtsAudio();
  else scheduleSelectionRead();
});
document.addEventListener("touchend", scheduleSelectionRead);

function boot() {
  if (!localStorage.getItem("nexora_dark_theme_restored_v2")) {
    localStorage.setItem("nexora_theme", "dark");
    localStorage.setItem("nexora_dark_theme_restored_v2", "pending");
  }
  applyTheme();
  applyLanguage();
  renderCairoClock();
  setInterval(renderCairoClock, 1000);
  const lastAccount = localStorage.getItem("nexora_last_account") || "";
  $("#authIdentity").value = lastAccount;
  $("#platform").classList.add("hidden");
  showAuth();
  handlePlatformHash();
}

boot();
