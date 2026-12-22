1) How to Deploy New Code Updates


## Step 1 (Once): Push local backend-java/ changes to GitHub


cd /Users/worknai/Documents/2030/jan/namastey
git add backend-java
git commit -m "chore(backend): harden Spring Boot config and add Docker/Nginx deployment"
git push origin main

## Step 2 Then sync the VPS sparse checkout once with origin/main:

ssh root@200.234.45.233 "cd /opt/namastey-backend/app && git fetch origin main && git reset --hard origin/main"


## 3 Step3 For every future code update via GitHub

ssh root@200.234.45.233
cd /opt/namastey-backend/app
git pull origin main
cd /opt/namastey-backend
cp ./app/backend-java/Dockerfile ./Dockerfile
docker compose up -d --build

## 4 step 4 Verify logs and health:



docker ps --filter name=namastey-backend
docker logs --tail 50 namastey-backend
curl -sS https://api.namasteyindia.in/api/v1/health



## Extra : D. Routine Verification & Troubleshooting Commands


# Container health & resource usage
docker ps --filter name=namastey-backend
docker stats --no-stream namastey-backend

# Live logs
docker logs -f --tail 100 namastey-backend

# Nginx syntax test & logs for api.namasteyindia.in
docker exec gymproplus-nginx-1 nginx -t
docker exec gymproplus-nginx-1 tail -n 50 /var/log/nginx/api.namasteyindia.in.error.log

# End-to-end API checks
curl -i https://api.namasteyindia.in/api/v1/health
curl -sS 'https://api.namasteyindia.in/api/v1/artists?limit=2'



2) if cahnged the .env file 



## step1 

nano /opt/namastey-backend/.env

## step 2 

cd /opt/namastey-backend
docker compose up -d --force-recreate