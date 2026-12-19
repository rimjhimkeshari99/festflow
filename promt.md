Act as a senior full-stack developer and help me build a complete project called FestFlow – Dynamic College Festival Planner.

IMPORTANT: I am a beginner and this is my first vibe-coding project. Build the application step by step, keep the code clean, explain important decisions, and do not skip testing.

PROJECT OBJECTIVE:
Create an intelligent college festival planning system that automatically schedules events, venues, volunteers and budgets. It must dynamically reschedule when unexpected disruptions occur.

TECH STACK:
Frontend:
- React.js with Vite
- Tailwind CSS
- Recharts
- Lucide React icons

Backend:
- Python
- FastAPI
- Pydantic

Optimization:
- Google OR-Tools CP-SAT

Database:
- SQLite initially, designed so it can later migrate to PostgreSQL.

FEATURES:

1. Dashboard with total events, venues, volunteers, budget and upcoming activities.

2. Event management: create, edit and delete events, with attendee count, duration, priority and volunteer requirements.

3. Venue management: venue capacity, facilities and availability.

4. Volunteer management: skills, availability and maximum assignments.

5. Smart scheduling: use Google OR-Tools to assign events to time slots, venues and volunteers.

6. Constraints:
- Never exceed venue capacity.
- Never double-book a venue.
- Never double-book a volunteer.
- Respect volunteer availability and maximum assignments.
- Respect the event budget.
- Never move completed events.

7. Disruption simulator:
- Speaker cancellation.
- Venue closure.
- Sponsor budget reduction.

8. Automatically generate a new feasible schedule after disruptions and display a change log.

9. Analytics showing budget usage, venue utilization and volunteer workload.

DEVELOPMENT INSTRUCTIONS:
- First inspect the empty workspace.
- Create a clear frontend/backend folder structure.
- First build and run the frontend.
- Then build and test the backend.
- Then implement the OR-Tools optimization engine.
- Integrate the frontend and backend.
- Use realistic sample data.
- Add error handling and validation.
- Write tests for important scheduling constraints.
- Create a README with installation and running instructions.
- Never use fake scheduling logic while claiming it is optimized.
- Do not leave buttons non-functional.
- Ask for my approval before destructive actions or installing unexpected dependencies.

Start by presenting the architecture and implementation plan. Then implement Phase 1 only. Explain how I can run and test it before moving to Phase 2.
Review my existing FestFlow dashboard and improve it without changing its current visual design.

Tasks:

1. Check all dashboard statistics for mathematical consistency.
2. Fix the event count mismatch.
3. Make the budget figures consistent everywhere.
4. Check all sidebar navigation links.
5. Make all Quick Action buttons functional.
6. Ensure Reset Demo restores the original sample data.
7. Ensure dashboard statistics update whenever events, venues, volunteers or budget data changes.
8. Check for console errors and fix them.

Do not redesign the dashboard. Preserve its existing colors, layout, typography and components.

After completing these tasks, explain which files you modified and how I can test each feature.
I have completed the first version of the FestFlow dashboard.

Now perform a complete functionality audit of my existing project.

IMPORTANT:
Do not redesign the UI. Preserve the current dark navy and purple theme.

Check the following:

1. Dashboard navigation works correctly.
2. Events page supports adding, editing and deleting events.
3. Venues page supports adding, editing and deleting venues.
4. Volunteers page supports adding, editing and deleting volunteers.
5. Smart Schedule page displays the current schedule.
6. Disruption Simulator has working controls.
7. Analytics displays data from the application.
8. Reset Demo restores the initial sample data.
9. All dashboard statistics update after data changes.
10. Check for broken buttons, console errors and runtime errors.

For every feature:
- Identify whether it is fully functional, partially functional or only a visual placeholder.
- Fix simple bugs.
- Do not claim that a feature works unless you have tested it.
- Provide a report of the results.

Do not start implementing OR-Tools yet. First complete this audit.
