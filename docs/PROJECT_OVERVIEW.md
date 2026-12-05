# Project overview

WorkZen serves students, freshers and other job seekers. It helps them find openings, see evidence for a match, improve resumes and manage applications. The initial target is approximately 100 registered users. Deployment capacity depends on measured concurrent use and scheduled workload.

The backend supports private profiles, resumes, application tracking, agent activity and in-app notifications. A shared worker ingests configured Greenhouse, Lever and Ashby employer boards and Jobicy's free remote-job feed, matches listings against saved preferences and prepares writing suggestions for resumes, career questions and interview practice. Coverage is bounded by connected boards, provider limits and refresh availability. Generated writing requires Gemini or a configured local FreeLLMAPI router. The React workspace shows source coverage and attribution alongside jobs.

See [the beginner’s guide](SETUP_GUIDE.md) for a local walkthrough and [project progress](../PROJECT_PROGRESS.md) for runtime verification.
