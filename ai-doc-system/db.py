import os
from pymongo import MongoClient

# MongoDB is optional: it only stores the job audit log shown on the Audit Logs page.
# Short timeouts make the API degrade gracefully (instead of hanging ~30 s per request)
# when MongoDB is not running.
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.environ.get("MONGO_DB_NAME", "docai")
MONGO_TIMEOUT_MS = int(os.environ.get("MONGO_TIMEOUT_MS", "2000"))

# Create a single reusable client (connects lazily on first use)
client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=MONGO_TIMEOUT_MS,
    connectTimeoutMS=MONGO_TIMEOUT_MS,
)
db = client[MONGO_DB_NAME]
job_logs = db["job_logs"]
