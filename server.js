const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Simple In-Memory Queue to mimic BullMQ for local development
class VideoQueue {
  constructor(io) {
    this.jobs = [];
    this.isProcessing = false;
    this.io = io;
  }

  add(jobId, prompt) {
    this.jobs.push({ jobId, prompt });
    this.io.emit('jobAdded', { jobId, status: 'pending' });
    this.processNext();
  }

  async processNext() {
    if (this.isProcessing || this.jobs.length === 0) return;
    
    this.isProcessing = true;
    const job = this.jobs.shift();
    
    console.log(`[JobQueue] Processing job: ${job.jobId} - Prompt: ${job.prompt}`);
    
    try {
      // 1. Submit job to FastAPI Microservice
      const submitRes = await fetch('http://127.0.0.1:8000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: job.prompt, job_id: job.jobId })
      });
      
      if (!submitRes.ok) {
        throw new Error(`FastAPI submission failed: ${submitRes.statusText}`);
      }
      
      // 2. Poll FastAPI for Status (Mimicking Redis/BullMQ behavior)
      let isDone = false;
      while (!isDone) {
        await new Promise(res => setTimeout(res, 1000)); // Poll every 1 second
        
        const statusRes = await fetch(`http://127.0.0.1:8000/api/status/${job.jobId}`);
        if (statusRes.ok) {
          const data = await statusRes.json();
          console.log(`[FastAPI Status] Job ${job.jobId}: ${data.status} (${data.progress}%) - ${data.message}`);
          
          if (data.status === 'processing') {
            this.io.emit('progress', { jobId: job.jobId, status: 'processing', progress: data.progress, message: data.message });
          } else if (data.status === 'completed') {
            this.io.emit('completed', { jobId: job.jobId, videoUrl: data.url });
            isDone = true;
          } else if (data.status === 'failed') {
            throw new Error(data.message);
          }
        }
      }
      
      console.log(`[JobQueue] Completed job: ${job.jobId}`);
      
    } catch (error) {
      console.error(`[JobQueue] Failed job: ${job.jobId}`, error);
      this.io.emit('failed', { jobId: job.jobId, error: error.message });
    } finally {
      this.isProcessing = false;
      this.processNext();
    }
  }
}

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      
      // We can expose an internal endpoint to add jobs to the queue from Next.js API route
      if (parsedUrl.pathname === '/_internal/add_job' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const data = JSON.parse(body);
            if (data.jobId && data.prompt) {
              app.videoQueue.add(data.jobId, data.prompt);
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true }));
            } else {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Missing jobId or prompt' }));
            }
          } catch (e) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Invalid JSON' }));
          }
        });
        return;
      }
      
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });
  
  app.videoQueue = new VideoQueue(io);

  io.on('connection', (socket) => {
    console.log('Client connected to WebSockets:', socket.id);
    
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  server.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
