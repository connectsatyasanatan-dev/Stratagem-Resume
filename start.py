import subprocess
import os
import time
import sys

def run_backend_services():
    print("🚀 Starting AI Resume Optimizer Backend Services...\n")
    
    # Ensure paths are correct for Windows
    root_dir = os.path.abspath(os.path.dirname(__file__))
    backend_dir = os.path.join(root_dir, "backend")
    
    python_exe = os.path.join(backend_dir, "venv", "Scripts", "python.exe")
    celery_exe = os.path.join(backend_dir, "venv", "Scripts", "celery.exe")

    if not os.path.exists(python_exe):
        print(f"❌ Virtual environment not found at {python_exe}!")
        print("Please run: python -m venv backend\\venv and install requirements first.")
        sys.exit(1)

    processes = []

    try:
        # 1. Start Backend (Uvicorn)
        print("⏳ Starting Backend Server (Uvicorn on port 8000)...")
        backend_process = subprocess.Popen(
            [python_exe, "-m", "uvicorn", "app.main:app", "--reload", "--port", "8000"],
            cwd=backend_dir
        )
        processes.append(("Backend Server", backend_process))

        # 2. Start Celery Worker
        print("⏳ Starting Celery Worker...")
        celery_process = subprocess.Popen(
            [celery_exe, "-A", "app.tasks.celery_app", "worker", "--loglevel=info", "--pool=solo"],
            cwd=backend_dir
        )
        processes.append(("Celery Worker", celery_process))

        print("\n✨ Backend services are running! Press Ctrl+C to stop them cleanly.\n")

        # Keep main process alive
        while True:
            time.sleep(1)

    except KeyboardInterrupt:
        print("\n🛑 Stopping all backend services cleanly...")
        for name, p in processes:
            print(f"Stopping {name}...")
            p.terminate()
            
        # Wait a bit for graceful shutdown
        for name, p in processes:
            try:
                p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                print(f"Force killing {name}...")
                p.kill()
                
        print("✅ All backend services stopped.")

if __name__ == "__main__":
    run_backend_services()
