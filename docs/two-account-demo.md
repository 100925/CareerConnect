# Run a two-account CareerConnect demo

Use the setup in the root README and two browser profiles or separate private/regular windows. Each window needs its own signed-in identity.

| Stage | Recruiter window | Candidate window | Expected result |
| --- | --- | --- | --- |
| Set up | Register a recruiter and sign in. | Register a job seeker and sign in. | Each welcome message shows the corresponding name and role. |
| Publish | Open **Post job**. Publish “Reporting Intern” at “Example Analytics”, located in “Remote”, requiring “SQL, Power BI”. | Open **Jobs** and search for “Reporting Intern”. | The posting includes the recruiter’s company and location. |
| Match | Keep the recruiter account signed in. | Save “SQL” on **Profile**. Open **Recommendations**. | The posting has a 50% match and lists Power BI as missing. |
| Apply | Open **Applications** after the candidate applies. | Bookmark the posting, check **Bookmarks**, and apply once. | Both accounts see the application. |
| Schedule | Change the status to **Interview** and enter an explicit date, time and timezone. | Reopen **Applications**. | The candidate sees the recruiter’s update. |

If a view was already open before an action in the other window, reopen it to fetch current data. Use fictional accounts and postings for screenshots.
