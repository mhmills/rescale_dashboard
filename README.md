# Marc Mills' Rescale Jobs Dashboard

## How to use this Package

### Prerequisites

The application is fully containerized. The host machine only needs:

- `make`
- Docker
- Docker Compose v2
- Bash
- Internet access so Docker can pull the required images and dependencies

No host Python, Node.js, npm, PostgreSQL, or Playwright installation is required. Run all commands below from the top-level project directory, the directory containing this README and the `Makefile`.

### Build the Docker images

```bash
make build
```

This builds the Django backend, React/Vite frontend, and their dependencies as Docker images.

### Start the application

```bash
make up
```

This starts the PostgreSQL database, Django API, and React/Vite frontend with Docker Compose.

Once the services are ready, open:

- Frontend: <http://localhost:5173/>
- Backend API: <http://localhost:8000/api/jobs/>

The Django container runs migrations during startup. The database data is stored in a Docker volume so it survives ordinary container stops and rebuilds.

### Run the end-to-end tests

```bash
make test
```

This is the reproducible test command. It:

1. Removes existing application containers without removing database volumes.
2. Builds the application and Playwright test images.
3. Starts the database, backend, and frontend services.
4. Waits for the services to become ready.
5. Runs the Playwright E2E tests inside the Dockerized test environment.

The tests exercise the application through the browser and cover workflows such as loading the dashboard, creating jobs, setting initial statuses, updating statuses, and validating invalid job names.

### Stop the containers

```bash
make stop
```

This stops the running containers while preserving Docker volumes and database data.

### Reset to a clean slate

```bash
make clean
```

This stops and removes the Compose containers, networks, and volumes. It removes the PostgreSQL data and the frontend dependency volume, so the next `make up` or `make test` starts from a clean database and reinstalls dependencies inside Docker.

For a normal development cycle:

```bash
make build
make up
```

For a clean, reproducible build and test run:

```bash
make test
```
Running `make clean` prior to the test run can also optionally empty the Docker environment.

## Performance Considerations
- **Pagination:** The job list allows users to view a maximum of 50, 100, or 250 jobs at a time. For a database that may contain millions of jobs, server-side pagination limits the number of records retrieved and rendered for each request.
- **Filtering and Sorting:** These operations were initially performed on the frontend, but were later moved to the backend. This allows them to be applied across the entire dataset rather than only to the jobs on the current page.
- **Job Status History:** Status history is returned by the server only when a user opens a job's detail page. Earlier iterations queried the backend for the full status history of every job in the list response.
- **Database Indexing:** The backend database contains these indexes:
  - Job creation-time and update-time ordering: These feed directly into the frontend's sorting capability.
  - Job status time ordering: For each job, this puts the newest status first. This reduces latency while visiting a job's detailed view.
- **Caching:** I considered adding frontend caching, but ultimately decided _not_ to because the database-intensive operations were already optimized by the other changes. If this were a long-term project, I would do more thorough testing to measure the benefits of caching. For now, I expect the backend optimizations to have a more significant impact on performance.

## Implementation Time & AI Assistance
I spent ~8 hours working on this project, largely due to my initial hesitance to rely heavily on AI and inexperience with Django, PostgreSQL, and Playwright, along with minimal experience with React. Much of that time was spent reading documentation and watching tutorials (see the [references](#references) below).

I also relied heavily on the GitHub Copilot extension in VS Code due to this inexperience, and I have included the chat history in this package. I generally prefer to write code by hand, using AI as a supplement for ops script writing, data filtering, and IAC stack template parsing among other tasks. To deliver a thorough solution for this project within a reasonable amount of time, I found it necessary to have AI write most of the code.

In my prompts I was as specific as possible, identified necessary code files as context, and questioned the agent's answers where I was unsure of their correctness. I am aware of AI's tendency to confidently provide incorrect guidance, and this skepticism allowed me to ensure the end result was the desired behavior. My transcripts with GitHub Copilot are available [here](./copilot_transcripts/).

## References
- **Documentation**
  - [Django](https://docs.djangoproject.com/en/5.2/)
  - [Vite](https://vite.dev/guide/)
- **Video Tutorials**
  - [Create APIs with Django Rest Framework](https://www.youtube.com/watch?v=qULNBS0cd5g)
  - [Create a React frontend (with Vite) and a Django backend](https://www.youtube.com/watch?v=WlnFVeCGuHc)