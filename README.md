
# RMIT COSC2299 SEPT Major Project
---------------------------------------------------------------------------------------------------
## Welcome to EventHub!

<img src="front-end/public/logoRed.png" alt="Project Logo" width="200"/>

# Group Information

## Group-P04-01

## Members
* Suha Fathima (s4093397)
* Benjamin Szetey (s3945483)
* Farhan Anjum (s4054449)
* Kerry Theodorou (s4087182)
* Nathan Lewis (s3993380)
* Shrish Agarwal (s4092116)


## Demo Password and Users
Use these to test out different functionalities:

**Student Functionality:**
Email = s4093397@student.rmit.edu.au
Password = Suha123!!

Email = s4054449@student.rmit.edu.au
Password = Farhan123!!

**Admin Functionality:**
Email = s4092116@student.rmit.edu.au
Password = Shrish123!!

Email = s3993380@student.rmit.edu.au
Password = Nathan123!!

**Organiser Functionality:**
Email = s4087182@student.rmit.edu.au
Password = Kerry123!!

Email = s3945483@student.rmit.edu.au
Password = Ben123!!

## How To Run The Program
1. CREATE A .env file (check if a .env file is made)
```bash
REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyC5M1_MLScAFKYwQpCbXyqlw-g7C-SBu_Q
```
Use this API Key for the Google Maps API.
**NOTE:** Both `front-end` and `back-end` terminals have to be running simultaneuously for the webpage to work.
Run front-end with:
```bash
cd front-end
npm install
npm start
```
Run back-end with:
### Linux / MacOS
```bash
cd back-end
./mvnw spring-boot:run
```
or 
### Windows
```bash
cd back-end
mvnw spring-boot:run
```

## Boot with Docker compose
To create images and boot a container with docker compose run the following in the top-most directory
```bash
docker-compose up --build
```
note: this may take a few minutes to create the images

You can stop the container by pressing CTRL-D in the docker terminal.

Once the images and container have been created you can restart the container without rebuilding by using:
```bash
docker-compose up
```

## How to deploy to Kubernetes

### Prerequisites (Docker Desktop only)
- Docker Desktop with Kubernetes enabled (Settings → Kubernetes → Enable Kubernetes)
- `kubectl` installed (Docker Desktop ships with it) and pointing to the Docker Desktop context
- NGINX Ingress Controller (install in the steps below)
Public images are available: https://hub.docker.com/r/nathanlewis263/team-project-p04-p01
- NOTE: You can build and push your own copies under your own Docker username

### 1) Images
This repo has two images: `frontend` and `backend`. You can either use the public images (recommended on Docker Desktop) or build your own.

```bash
# From repo root

# Backend image
docker build -t <your-dockerhub-username>/team-project-p04-p01:backend-latest ./back-end
docker push <your-dockerhub-username>/team-project-p04-p01:backend-latest

# Frontend image
docker build -t <your-dockerhub-username>/team-project-p04-p01:frontend-latest ./front-end
docker push <your-dockerhub-username>/team-project-p04-p01:frontend-latest
```

### 2) Install NGINX Ingress Controller
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml
kubectl get pods -n ingress-nginx
```

### 3) Create namespace
```bash
kubectl create namespace app
```

### 4) Apply app manifests
```bash
kubectl apply -n app -f k8s/backend.yaml
kubectl apply -n app -f k8s/frontend.yaml
kubectl apply -n app -f k8s/frontend-ingress.yaml
kubectl apply -n app -f k8s/backend-ingress.yaml
```
### 5a) If you have built your own images:
```bash
kubectl set image deployment/backend backend=<your-dockerhub-username>/team-project-p04-p01:backend-latest -n app
kubectl set image deployment/frontend frontend=<your-dockerhub-username>/team-project-p04-p01:frontend-latest -n app
```

### 5b) Access the app (Docker Desktop)
- Once the ingress controller is ready and manifests are applied, open:
  - http://localhost/
  - API is served under http://localhost/api

## How to Test Our Code 
Test front-end with:
```bash
cd front-end
npm install
npm test -- --watchAll=false
```
Test back-end with:
### Linux / MacOS
```bash
cd back-end
./mvnw clean test
```
or 
### Windows
```bash
cd back-end
mvnw clean test
```
## How to Run Production Database 
- Our project runs in two modes : H2 (dev) and Supabase (prod)
### Development Mode (H2) - Used for testing and development
### Linux / MacOS
``` bash
 cd back-end
 ./mvnw spring-boot:run
```
or 
### Windows
``` bash
 cd back-end
 mvnw spring-boot:run
```
### Production Mode - Supabase Backend
### Linux / MacOS
``` bash
cd back-end
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```
or
### Windows
``` bash
cd back-end
mvnw spring-boot:run -Dspring-boot.run.profiles=prod
```
Database Migrations
- To sync migrations with production, run:
```bash
cd back-end
npm run migrations:sync
```
- To push migrations to Supabase using Supabase CLI (after `supabase login` and `supabase link`):
```bash
cd back-end
supabase db push
```
- Migrations are stored in `back-end/supabase/migrations/`

## SRS Document Work 
- Introduction , Assumptions and Constraints (Suha)
- Functional Requirements (Kerry and Farhan)
- Non Functional Requirements (Shrish)
- System Architecture Design (Ben)
- UI Design Wireframes (Nathan)
- Dependencies , References, and Glossary (All team members)

## Records

* Github repository: https://github.com/cosc2299-2025/team-project-group-p04-01
* Github Project Board : https://github.com/orgs/cosc2299-2025/projects/93/views/1
* Communication Tool: [Teams](https://teams.microsoft.com/l/channel/19%3AcakTW2hwyRghgN-xPAmmgqdBN_agVxB8HzM-Y2XEP4I1%40thread.tacv2/General?groupId=9e9f2374-64e9-43f3-abb3-58fb2c847de1&tenantId=d1323671-cdbe-4417-b4d4-bdb24b51316b)


## Minutes and Sprint 
The Sprint and Minutes are documented as followed:
### Milestone 1 
* The SRS Document is located in the `docs/Milestone1` folder and is called `SRSDocument-P04-01`.
* The Minutes for each meeting are located in the `docs/Milestone1/Minutes`.
* The Sprint Notes for Sprint0 are located in the `docs/Milestone1/Sprint Notes`.

### Milestone 2 
* The Minutes for each meeting are located in the `docs/Milestone2/Minutes`.
* The Sprint Notes for Sprint1 are located in the `docs/Milestone2/Sprint1`.
* The updated SRS document is located in the `docs/Milestone2` folder and is called `SRSDocument-P04-01.pdf`.
* Test Cases Results are in a seperate document located in the `docs/Milestone2` folder and is called `TestCases-P04-01.pdf`.
* Burn-Down Chart for Sprint 1 is in a .png file located in the `docs/Milestone2` folder and is called `BurnDownChart-Sprint1.pdf`.
* Tutor Agreements are in a seperate document located in the `docs/Milestone2` folder and is called `Tutor Agreements.pdf`.

### Milestone 3
* The Minutes for each meeting are located in the `docs/Milestone3/Minutes`.
* The Sprint Notes for Sprint2 are located in the `docs/Milestone3/Sprint2`.
* The updated SRS document is located in the `docs/Milestone3` folder and is called `SRSDocument-P04-01.pdf`.
* Test Cases Results are in a seperate document located in the `docs/Milestone3` folder and is called `TestCases-P04-01.pdf`.
* Burn-Down Chart for Sprint 2 is in a .png file located in the `docs/Milestone3` folder and is called `BurnDownChart-Sprint2.pdf`.
* Tutor Agreements are in a seperate document located in the `docs/Milestone3` folder and is called `Tutor Agreements.pdf`.

## More Information
See [Instructions](INSTRUCTIONS.md)
