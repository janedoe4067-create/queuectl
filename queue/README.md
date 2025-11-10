````markdown
# QueueCTL - Background Job Processing System

QueueCTL is a command-line tool designed for managing and executing background tasks efficiently.  
Built using **Node.js** and **MongoDB**, it provides a lightweight and production-ready framework for distributed job processing with features like retries, worker management, persistence, and a dead letter queue.

---

## Overview

QueueCTL enables developers to create and manage background jobs that run asynchronously in worker processes.  
It supports multiple workers, exponential backoff retries, and persistent job tracking using MongoDB.  
Jobs that fail after exceeding retry limits are automatically moved to a Dead Letter Queue (DLQ).

---

## Features

- Background job queueing and monitoring  
- Multiple workers for parallel execution  
- Automatic retries with exponential backoff  
- Dead Letter Queue for failed jobs  
- Persistent job storage via MongoDB  
- Lightweight CLI interface  
- Configurable retry/backoff logic  
- Graceful worker shutdown  

---

## Tech Stack

- **Runtime:** Node.js  
- **Database:** MongoDB (with Mongoose)  
- **CLI Framework:** Commander.js  
- **Optional Dashboard:** Express.js + EJS templates  

---

## Installation and Setup

### Requirements
- Node.js v14 or newer  
- MongoDB v4.4 or newer  

### Setup Instructions

```bash
# Clone the repository
git clone https://github.com/manjureddy12/queuectl.git
cd queuectl

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env
# Then edit .env to include your MongoDB connection string

# Make CLI available globally
npm link
````

---

## Platform-Specific Notes

### Start MongoDB

**Windows:**

```bash
mongod --dbpath "C:\data\db"
```

**Linux/Mac:**

```bash
sudo systemctl start mongod
# or, if installed via brew
brew services start mongodb-community
```

### Viewing MongoDB Logs

**Windows:**

```bash
type C:\Program Files\MongoDB\Server\6.0\log\mongod.log
```

**Linux/Mac:**

```bash
sudo journalctl -u mongod
```

### Environment Variables

**Windows (PowerShell):**

```bash
setx MONGO_URI "mongodb://localhost:27017/queuectl"
```

**Linux/Mac (bash/zsh):**

```bash
export MONGO_URI="mongodb://localhost:27017/queuectl"
```

---

## Basic Usage

Once installed, you can manage jobs directly from the terminal.

```bash
# Enqueue a new job
queuectl enqueue "echo 'Test Job'"

# Start workers
queuectl worker start --count 3

# Check current status
queuectl status

# List pending jobs
queuectl list --state pending

# Launch dashboard (optional)
npm start
# Access: http://localhost:3000
```

---

## CLI Commands

### Job Management

```bash
# Add new job
queuectl enqueue "sleep 5"

# Add job with JSON input
queuectl enqueue '{"id":"job1","command":"echo Example","priority":2}'

# Add job with options
queuectl enqueue "curl https://example.com" --priority 5 --retries 4
```

### Worker Management

```bash
# Start workers
queuectl worker start --count 3

# Stop all workers
queuectl worker stop
```

### Status and Listing

```bash
# Display queue status
queuectl status

# List all jobs
queuectl list

# Filter by job state
queuectl list --state failed
queuectl list --state completed

# Limit number of jobs displayed
queuectl list --limit 20
```

### Dead Letter Queue (DLQ)

```bash
# View DLQ jobs
queuectl dlq list

# Retry failed job from DLQ
queuectl dlq retry job_abc123

# Delete specific DLQ job
queuectl dlq delete job_abc123

# Clear all DLQ jobs
queuectl dlq clear
```

### Configuration Management

```bash
# Show configuration
queuectl config get

# View specific setting
queuectl config get max-retries

# Update configuration
queuectl config set max-retries 5
queuectl config set backoff-base 3
```

---

## Architecture Overview

```
CLI → Job Manager → MongoDB
             ↓
         Worker Pool
             ↓
     Retry & Backoff Engine
             ↓
       ┌───────────────┬───────────────┐
       │ Retry System  │ Dead Letter   │
       │ (Backoff)     │ Queue Storage │
       └───────────────┴───────────────┘
```

### Components

* **CLI Tool:** Handles user commands.
* **Job Manager:** Manages queueing, scheduling, and job updates.
* **Workers:** Run queued jobs concurrently.
* **Retry Engine:** Implements exponential retry delay.
* **DLQ:** Stores permanently failed jobs.

---

## Job Lifecycle

```
PENDING → PROCESSING → (COMPLETED | FAILED)
                             ↓
                        Retry Check
                         ↓      ↓
                     Backoff   DLQ
```

### Lifecycle Stages

1. **Pending:** Awaiting execution.
2. **Processing:** A worker is executing the command.
3. **Completed:** Executed successfully.
4. **Failed:** Failed but eligible for retry.
5. **Dead (DLQ):** Moved after exceeding retry limit.

---

## MongoDB Job Schema

```javascript
{
  id: String,
  command: String,
  state: { type: String, enum: ['pending', 'processing', 'completed', 'failed', 'dead'] },
  attempts: Number,
  max_retries: Number,
  priority: Number,
  next_retry_at: Date,
  output: String,
  error: String,
  locked_at: Date,
  locked_by: String,
  created_at: Date,
  updated_at: Date,
  completed_at: Date
}
```

---

## Worker Flow

Workers pull jobs atomically from MongoDB using `findOneAndUpdate()` to ensure no duplicates.
Jobs execute using Node’s `child_process.exec()` method.

### Execution

* Successful jobs update to **completed**.
* Failed jobs trigger the retry engine.

### Retry and Backoff

Backoff formula:

```
delay = base ^ attempts
```

Example with base = 2:

| Attempt | Delay (s) | Action      |
| ------- | --------- | ----------- |
| 1       | 2         | Retry job   |
| 2       | 4         | Retry job   |
| 3       | 8         | Retry job   |
| 4       | -         | Move to DLQ |

---

## Testing

### Automated Tests

```bash
node test/test.js
```

### Manual Testing

**Terminal 1 – Start Workers**

```bash
queuectl worker start --count 2
```

**Terminal 2 – Add Test Jobs**

```bash
queuectl enqueue "echo 'Success case'"
queuectl enqueue "exit 1"
queuectl enqueue "nonexistentcommand"
queuectl enqueue "sleep 10"
queuectl enqueue "echo 'High priority'" --priority 10
```

| Test Case             | Expected Result                       |
| --------------------- | ------------------------------------- |
| Valid command         | Job completes successfully            |
| Exit code 1           | Retries and then moves to DLQ         |
| Invalid command       | Retries, then DLQ                     |
| Interrupted execution | Job resumes on restart                |
| Parallel jobs         | Multiple workers handle distinct jobs |

---

## Summary

QueueCTL provides a robust, CLI-driven background job management system for Node.js.
It enables efficient concurrency with worker pools, ensures reliability through retries and persistence, and provides fault tolerance with a Dead Letter Queue.
Its minimal dependencies and flexible CLI make it a strong choice for scalable job processing in both development and production environments.

```
```
